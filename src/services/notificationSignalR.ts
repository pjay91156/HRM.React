import {
    HubConnection,
    HubConnectionBuilder,
    LogLevel,
} from "@microsoft/signalr";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL as string;
const HUB_URL = `${API_BASE_URL.replace(/\/api\/?$/, "")}/hubs/notifications`;

let connection: HubConnection | null = null;
let startPromise: Promise<HubConnection> | null = null;

// React StrictMode double-invokes effects in dev (mount -> cleanup -> mount),
// synchronously, before the first mount's start() has resolved. Both mounts
// share the same in-flight connection/startPromise below, but each will also
// call stopNotificationConnection() on its own cleanup. Without a refcount,
// the first mount's cleanup would stop the connection the second mount is
// still relying on, right after it finishes connecting. The refcount defers
// the actual stop() until the last active caller has also asked to stop.
let refCount = 0;

export const startNotificationConnection = async (
    token: string
): Promise<HubConnection> => {

    refCount++;

    if (connection?.state === "Connected") {
        return connection;
    }

    if (startPromise) {
        return startPromise;
    }

    connection = new HubConnectionBuilder()
        .withUrl(HUB_URL, {
            accessTokenFactory: () => token,
        })
        .withAutomaticReconnect()
        .configureLogging(LogLevel.Information)
        .build();

    const connectionToStart = connection;

    startPromise = connectionToStart
        .start()
        .then(() => {
            console.log("SignalR connected.");
            return connectionToStart;
        })
        .finally(() => {
            startPromise = null;
        });

    return startPromise;
};

export const stopNotificationConnection = async () => {
    refCount = Math.max(0, refCount - 1);

    // Another mount (e.g. StrictMode's second effect invocation) is still
    // using this connection - leave it running.
    if (refCount > 0) {
        return;
    }

    // Avoid stopping while a connection is still handshaking (e.g. React
    // StrictMode's mount/unmount/mount in dev), which otherwise surfaces as
    // "Server returned an error on close: Connection closed with an error."
    if (startPromise) {
        try {
            await startPromise;
        } catch {
            // start() failed; nothing further to stop.
        }
    }

    // A new start() may have come in while we were awaiting above - only
    // stop if we're still the last one out.
    if (connection && refCount === 0) {
        const connectionToStop = connection;
        connection = null;
        await connectionToStop.stop();
    }
};
import { useEffect, useMemo, useState } from "react";
import { Trash2, CalendarDays, Plus } from "lucide-react";
import { type AttendanceSessionsResponse, type SessionChange } from "../../models/RegularizeAttendance";
import { submitRegularizationRequest } from "../../services/regularizeAttendanceService";
import { Modal, Button, FormField, Input, Textarea, Card, IconButton } from "../ui";

interface AttendanceRegularizationModalProps {
    isOpen: boolean;
    attendanceDate: string;
    attendanceData: AttendanceSessionsResponse | null;
    onClose: () => void;
}

const formatTime = (dateTime?: string | null) => {
    if (!dateTime) return "";
    return new Date(dateTime).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: false });
};

const formatWorkingHours = (hours?: number) => {
    if (!hours) return "00h 00m";
    const totalMinutes = Math.round(hours * 60);
    return `${Math.floor(totalMinutes / 60).toString().padStart(2, "0")}h ${(totalMinutes % 60).toString().padStart(2, "0")}m`;
};
const calculateWorkingHours = (
    checkIn: string,
    checkOut: string
) => {

    if (!checkIn || !checkOut)
        return 0;

    const start = new Date(`2000-01-01T${checkIn}:00`);

    const end = new Date(`2000-01-01T${checkOut}:00`);

    const diff = end.getTime() - start.getTime();

    if (diff <= 0)
        return 0;

    return diff / (1000 * 60 * 60);

};
const validateAllSessions = (allSessions: any): string => {

    for (const current of allSessions) {

        // Skip incomplete new sessions while user is typing
        if (!current.checkIn && !current.checkOut)
            continue;

        if (!current.checkIn)
            return `Session ${current.sessionNumber}: Check In is required.`;

        if (!current.checkOut)
            return `Session ${current.sessionNumber}: Check Out is required.`;

        const currentStart = new Date(`2000-01-01T${current.checkIn}:00`);
        const currentEnd = new Date(`2000-01-01T${current.checkOut}:00`);

        if (currentEnd <= currentStart)
            return `Session ${current.sessionNumber}: Check Out must be greater than Check In.`;

        for (const other of allSessions) {

            if (current.sessionId === other.sessionId)
                continue;

            if (!other.checkIn || !other.checkOut)
                continue;

            const otherStart = new Date(`2000-01-01T${other.checkIn}:00`);
            const otherEnd = new Date(`2000-01-01T${other.checkOut}:00`);

            const isOverlap =
                currentStart < otherEnd &&
                currentEnd > otherStart;

            if (isOverlap) {

                return `Session ${current.sessionNumber} overlaps with Session ${other.sessionNumber}.`;

            }
        }
    }

    return "";
};


export default function AttendanceRegularizationModal({
    isOpen,
    attendanceDate,
    attendanceData,
    onClose,
}: AttendanceRegularizationModalProps) {
    const [sessions, setSessions] = useState(
        attendanceData?.sessions ?? []
    );

    const [sessionChanges, setSessionChanges] = useState<SessionChange[]>([]);
    const [tempSessionCounter, setTempSessionCounter] = useState(1);
    const [validationError, setValidationError] = useState("");
    const [reason, setReason] = useState("");
    const [reasonError, setReasonError] = useState("");
    const [noChangesError, setNoChangesError] = useState("");
    const [submitError, setSubmitError] = useState("");

    useEffect(() => {

        if (!attendanceData)
            return;

        setSessions(
            attendanceData.sessions.map(session => ({
                ...session,
                checkIn: formatTime(session.checkIn),
                checkOut: formatTime(session.checkOut)
            }))
        );

        setSessionChanges([]);

    }, [attendanceData]);
    const handleSubmit = async () => {

        setNoChangesError("");
        setSubmitError("");

        if (validationError) {
            return;
        }

        const isReasonMissing = !reason.trim();
        setReasonError(isReasonMissing ? "Please enter a reason." : "");

        if (isReasonMissing) {
            return;
        }

        if (sessionChanges.length === 0) {
            setNoChangesError("No changes found. Update a session before submitting.");
            return;
        }

        if (!attendanceData) {
            return;
        }

        const request = {
            attendanceId: attendanceData.attendanceId,
            reason,
            sessionChanges: sessionChanges.map(change =>
                change.changeType === "add"
                    ? { ...change, sessionId: null }
                    : change
            )
        };

        try {

            const response = await submitRegularizationRequest(request);

            if (response.success) {
                onClose();
            } else {
                setSubmitError(response.message || "Unable to submit regularization request.");
            }
        }
        catch (error: any) {
            console.error(error);
            setSubmitError(
                error?.response?.data?.message || "Unable to submit regularization request."
            );
        }
    };
    const handleTimeChange = (
        sessionId: string,
        field: "checkIn" | "checkOut",
        value: string
    ) => {

        const updatedSessions = sessions.map(session => {

            if (session.sessionId !== sessionId)
                return session;

            const updatedSession = {
                ...session,
                [field]: value
            };

            updatedSession.workingHours = calculateWorkingHours(
                updatedSession.checkIn,
                updatedSession.checkOut
            );


            return updatedSession;

        });

        setSessions(updatedSessions);
        const error = validateAllSessions(updatedSessions);

        setValidationError(error);
        if (sessionId.startsWith("temp-")) {

            const session = updatedSessions.find(x => x.sessionId === sessionId);

            if (!session)
                return;

            setSessionChanges(previous =>
                previous.map(change => {

                    if (change.sessionId !== sessionId)
                        return change;

                    return {
                        ...change,
                        after: {
                            checkIn: session.checkIn,
                            checkOut: session.checkOut
                        }
                    };

                })
            );

            return;
        }

        const original = attendanceData?.sessions.find(
            x => x.sessionId === sessionId
        );

        if (!original)
            return;

        const edited = updatedSessions.find(
            x => x.sessionId === sessionId
        );

        if (!edited)
            return;

        const before = {
            checkIn: formatTime(original.checkIn),
            checkOut: formatTime(original.checkOut)
        };

        const after = {
            checkIn: edited.checkIn,
            checkOut: edited.checkOut
        };

        const isChanged =
            before.checkIn !== after.checkIn ||
            before.checkOut !== after.checkOut;

        setSessionChanges(previous => {

            const others = previous.filter(
                x => x.sessionId !== sessionId
            );

            if (!isChanged)
                return others;

            return [
                ...others,
                {
                    sessionId,
                    changeType: "edit",
                    before,
                    after
                }
            ];

        });

    };
    const handleAddSession = () => {

        const tempId = `temp-${tempSessionCounter}`;

        const newSession = {
            sessionId: tempId,
            sessionNumber: sessions.length + 1,
            checkIn: "",
            checkOut: "",
            workingHours: 0
        };

        const updatedSessions = [...sessions, newSession];

        setSessions(updatedSessions);

        setValidationError(validateAllSessions(updatedSessions));

        setSessionChanges(prev => [
            ...prev,
            {
                sessionId: tempId,
                changeType: "add",
                before: {
                    checkIn: "",
                    checkOut: ""
                },
                after: {
                    checkIn: "",
                    checkOut: ""
                }
            }
        ]);

        setTempSessionCounter(prev => prev + 1);

    };
    const handleDeleteSession = (sessionId: string) => {

        const session = sessions.find(x => x.sessionId === sessionId);

        if (!session)
            return;

        // New session (not saved in DB)
        if (sessionId.startsWith("temp-")) {

            const updatedSessions = sessions
                .filter(x => x.sessionId !== sessionId)
                .map((x, index) => ({
                    ...x,
                    sessionNumber: index + 1
                }));

            setSessions(updatedSessions);

            setSessionChanges(previous =>
                previous.filter(x => x.sessionId !== sessionId)
            );

            return;
        }

        // Existing session

        const updatedSessions = sessions
            .filter(x => x.sessionId !== sessionId)
            .map((x, index) => ({
                ...x,
                sessionNumber: index + 1
            }));

        setSessions(updatedSessions);
        const error = validateAllSessions(updatedSessions);
        setValidationError(error);

        const before = {
            checkIn: session.checkIn,
            checkOut: session.checkOut
        };

        setSessionChanges(previous => {

            const others = previous.filter(
                x => x.sessionId !== sessionId
            );

            return [
                ...others,
                {
                    sessionId,
                    changeType: "delete",
                    before,
                    after: {
                        checkIn: "",
                        checkOut: ""
                    }
                }
            ];

        });

    };
    const afterApprovalHours = useMemo(() => {

        return sessions.reduce((total, session) => {

            return total + (session.workingHours ?? 0);

        }, 0);

    }, [sessions]);

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title="Attendance Regularization"
            size="xl"
            footer={
                <>
                    <Button variant="secondary" onClick={onClose}>Cancel</Button>
                    <Button variant="primary" onClick={handleSubmit}>Submit Request</Button>
                </>
            }
        >
            <div className="mb-6 inline-flex items-center gap-2 rounded-full bg-primary-50 dark:bg-primary-500/10 px-3 py-1 text-primary-600 dark:text-primary-400">
                <CalendarDays size={16} />
                <span className="text-xs font-bold uppercase tracking-wider">{attendanceDate}</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">

                {/* Left Column: Sessions */}
                <div className="flex flex-col gap-4">
                    <div className="flex items-center justify-between">
                        <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">Attendance Sessions</h3>
                        <Button variant="outline" size="sm" leftIcon={<Plus size={16} />} onClick={handleAddSession}>
                            Add Session
                        </Button>
                    </div>

                    <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2">
                        {sessions.map((session, index) => (
                            <div key={session.sessionId} className="flex items-center gap-3 border border-slate-200 dark:border-slate-700 rounded-xl p-3 bg-white dark:bg-slate-900 shadow-sm">
                                <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 w-5">#{index + 1}</span>
                                <Input
                                    type="time"
                                    value={session.checkIn}
                                    onChange={(e) =>
                                        handleTimeChange(
                                            session.sessionId,
                                            "checkIn",
                                            e.target.value
                                        )
                                    }
                                />
                                <span className="text-slate-400 dark:text-slate-500 text-sm">to</span>
                                <Input
                                    type="time"
                                    value={session.checkOut}
                                    onChange={(e) =>
                                        handleTimeChange(
                                            session.sessionId,
                                            "checkOut",
                                            e.target.value
                                        )
                                    }
                                />
                                <span className="text-sm font-semibold text-slate-700 dark:text-slate-300 min-w-[50px] text-right">{formatWorkingHours(session.workingHours)}</span>
                                <IconButton label="Delete session" tone="danger" onClick={() => handleDeleteSession(session.sessionId)}>
                                    <Trash2 size={18} />
                                </IconButton>
                            </div>
                        ))}
                    </div>
                    {validationError && (
                        <div className="mt-1 rounded-lg bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/20 px-3 py-2 text-sm text-rose-600 dark:text-rose-400">
                            {validationError}
                        </div>
                    )}
                </div>

                {/* Right Column: Reason + Summary */}
                <div className="space-y-6">
                    <FormField label="Reason for Regularization" required error={reasonError}>
                        <Textarea
                            value={reason}
                            onChange={(e) => {
                                setReason(e.target.value);
                                if (e.target.value.trim()) setReasonError("");
                            }}
                            error={!!reasonError}
                            rows={5}
                            placeholder="Explain why you are requesting this change..."
                            maxLength={500}
                        />
                        {noChangesError && (
                            <p className="text-xs text-rose-500">{noChangesError}</p>
                        )}
                        {submitError && (
                            <p className="text-xs text-rose-500">{submitError}</p>
                        )}
                    </FormField>

                    <Card padding="sm" bodyClassName="space-y-2">
                        <div className="flex justify-between items-center py-2 border-b border-slate-100 dark:border-slate-800">
                            <span className="text-sm text-slate-500 dark:text-slate-400">Current Total</span>
                            <span className="font-bold text-slate-900 dark:text-slate-100">{formatWorkingHours(attendanceData?.totalWorkingHours)}</span>
                        </div>
                        <div className="flex justify-between items-center py-2">
                            <span className="text-sm text-emerald-700 dark:text-emerald-400 font-semibold">After Approval</span>
                            <span className="font-bold text-emerald-700 dark:text-emerald-400"> {formatWorkingHours(afterApprovalHours)}</span>
                        </div>
                    </Card>
                </div>
            </div>
        </Modal>
    );
}

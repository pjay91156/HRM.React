import {
    ArrowUpRight,
    CalendarDays,
    Clock,
    FileText,
    PartyPopper,
    Sparkles,
    TrendingUp,
    Users,
    type LucideIcon,
} from "lucide-react";
import { cn } from "../../utils/cn";

interface ChatWelcomeProps {
    firstName?: string;
    onSelectPrompt: (prompt: string) => void;
}

interface Suggestion {
    icon: LucideIcon;
    title: string;
    prompt: string;
    iconClass: string;
}

const SUGGESTIONS: Suggestion[] = [
    {
        icon: CalendarDays,
        title: "Leave Management",
        prompt: "How many leaves do I have left this year?",
        iconClass: "bg-primary-50 text-primary-600 dark:bg-primary-500/10 dark:text-primary-300",
    },
    {
        icon: Clock,
        title: "Attendance",
        prompt: "Show my attendance summary for this month",
        iconClass: "bg-sky-50 text-sky-600 dark:bg-sky-500/10 dark:text-sky-400",
    },
    {
        icon: Users,
        title: "Employee Information",
        prompt: "Who are the members of my team?",
        iconClass: "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400",
    },
    {
        icon: TrendingUp,
        title: "Performance Reviews",
        prompt: "When is my next performance review?",
        iconClass: "bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400",
    },
    {
        icon: FileText,
        title: "Company Policies",
        prompt: "Explain the work from home policy",
        iconClass: "bg-rose-50 text-rose-600 dark:bg-rose-500/10 dark:text-rose-400",
    },
    {
        icon: PartyPopper,
        title: "Holidays",
        prompt: "What are the upcoming company holidays?",
        iconClass: "bg-fuchsia-50 text-fuchsia-600 dark:bg-fuchsia-500/10 dark:text-fuchsia-400",
    },
];

const getGreeting = () => {
    const hour = new Date().getHours();

    if (hour < 12) return "Good morning";
    if (hour < 17) return "Good afternoon";
    return "Good evening";
};

export default function ChatWelcome({ firstName, onSelectPrompt }: ChatWelcomeProps) {
    return (
        <div className="mx-auto flex min-h-full w-full max-w-4xl flex-col items-center justify-center px-4 py-6 sm:px-6 sm:py-8">
            <div className="relative mb-4 sm:mb-5" aria-hidden="true">
                <span className="absolute -inset-4 rounded-full bg-primary-400/30 blur-2xl dark:bg-primary-500/30" />
                <span className="relative inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-primary-500 to-primary-800 text-white shadow-lg shadow-primary-600/30 ring-4 ring-white sm:h-16 sm:w-16 dark:ring-slate-800">
                    <Sparkles size={28} />
                </span>
            </div>

            <h2 className="max-w-full break-words text-center text-xl font-semibold tracking-tight text-slate-900 sm:text-2xl dark:text-slate-100">
                {getGreeting()}
                {firstName && (
                    <>
                        ,{" "}
                        <span className="bg-gradient-to-r from-primary-600 to-primary-800 bg-clip-text text-transparent dark:from-primary-300 dark:to-primary-500">
                            {firstName}
                        </span>
                    </>
                )}
            </h2>

            <p className="mt-2 max-w-md text-center text-sm text-slate-500 dark:text-slate-400">
                How can I help you today? Choose a topic to get started, or type your own question below.
            </p>

            {/* Columns follow the chat area width, which shrinks when the history panel is open */}
            <div className="@container mt-6 w-full sm:mt-8">
                <div className="grid grid-cols-1 gap-3 sm:gap-4 @lg:grid-cols-2 @3xl:grid-cols-3">
                    {SUGGESTIONS.map(({ icon: Icon, title, prompt, iconClass }) => (
                        <button
                            key={title}
                            type="button"
                            onClick={() => onSelectPrompt(prompt)}
                            className="group flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-3 text-left shadow-sm transition duration-200 hover:border-primary-300 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500/40 motion-safe:hover:-translate-y-0.5 sm:items-start sm:p-4 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-primary-500/50"
                        >
                            <span
                                className={cn(
                                    "inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg",
                                    iconClass
                                )}
                            >
                                <Icon size={18} />
                            </span>

                            <span className="min-w-0 flex-1">
                                <span className="block text-sm font-semibold text-slate-900 dark:text-slate-100">
                                    {title}
                                </span>
                                <span className="mt-0.5 block text-xs leading-5 text-slate-500 dark:text-slate-400">
                                    {prompt}
                                </span>
                            </span>

                            <ArrowUpRight
                                size={16}
                                className="shrink-0 text-slate-300 transition-colors group-hover:text-primary-600 dark:text-slate-600 dark:group-hover:text-primary-400"
                            />
                        </button>
                    ))}
                </div>
            </div>
        </div>
    );
}

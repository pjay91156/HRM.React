import React, { useState, useRef, useEffect, useLayoutEffect, useMemo } from "react";
import { useNavigate, useLocation, Outlet } from "react-router-dom";
import {
    LayoutDashboard, Users, Building2, ChevronDown, LogOut, Briefcase,
    CalendarRange, Clock, Menu, Bell, User, Lock, Settings, TrendingUp,
    FileSpreadsheet,
    DoorOpen,
    CalendarDays,
    FileText,
    Bot,
    History,
    BookOpenText,
    GraduationCap,
} from "lucide-react";

import hrmLogo from "../assets/images/HRM.png";
import { formatTimeAgo } from "../utils/datetime";
import ThemeToggle from "../components/common/ThemeToggle";
import {
    startNotificationConnection,
    stopNotificationConnection,
} from "../services/notificationSignalR";
import { type NotificationItem } from "../models/Notification";
import {
    getMyNotifications,
    markNotificationAsRead,
    markAllNotificationsAsRead,
} from "../services/notificationService";
import { logout } from "../services/authService";
import profileService from "../services/profileService";
import { type MyProfile } from "../models/Profile";
import MyProfileModal from "../components/modals/MyProfileModal";
import ChangePasswordModal from "../components/modals/ChangePasswordModal";
import { getMediaUrl } from "../utils/media";
import type { HubConnection } from "@microsoft/signalr/dist/esm/HubConnection";

interface NavSubItem {
    id: string;
    label: string;
    path: string;
    adminOnly?: boolean;
}

interface NavItem {
    id: string;
    label: string;
    icon: React.ReactNode;
    path?: string;
    subItems?: NavSubItem[];
    adminOnly?: boolean;
}

const NAV_ITEMS: NavItem[] = [
    { id: "Dashboard", label: "Dashboard", path: "/dashboard", icon: <LayoutDashboard size={18} /> },
    {
        id: "Employees",
        label: "Employees",
        icon: <Users size={18} />,
        subItems: [
            { id: "AllEmployees", label: "All Employees", path: "/employees", adminOnly: true },
            { id: "MyTeam", label: "My Team", path: "/myteam" },
        ],
    },
    {
        id: "LeaveManagement",
        label: "Leave Management",
        icon: <CalendarRange size={18} />,
        subItems: [
            { id: "LeaveTypes", label: "Leave Types", path: "/leave-types", adminOnly: true },
            { id: "ApplyLeave", label: "Apply Leave", path: "/leave-request" },
            { id: "MyLeaves", label: "My Leaves", path: "/my-leaves" },
            { id: "TeamLeaves", label: "Team Leaves", path: "/team-leaves" },
            { id: "LeaveCalendar", label: "Leave Calendar", path: "/team-leave-calendar" },
        ],
    },
    {
        id: "HolidayManagement",
        label: "Holiday Management",
        icon: <CalendarDays size={18} />,
        subItems: [
            { id: "Holidays", label: "Holidays", path: "/holiday-management/holidays", adminOnly: true },
            { id: "HolidayCalendar", label: "Calendar", path: "/holiday-management/calendar" },
        ],
    },
    {
        id: "Attendance",
        label: "Attendance",
        icon: <Clock size={18} />,
        subItems: [
            { id: "MyAttendance", label: "My Attendance", path: "/my-attendance" },
            { id: "TeamAttendance", label: "Team Attendance", path: "/team-attendance" },
            { id: "RegularizeAttendance", label: "Regularize Attendance", path: "/regularize-attendance" },
            { id: "MyRegularizationRequests", label: "My Regularization Requests", path: "/my-regularization-requests" },
            { id: "TeamRegularizeAttendanceRequests", label: "Team Regularize Attendance Requests", path: "/team-regularize-attendance-requests" },
        ],
    },
    {
        id: "PerformanceManagement", label: "Performance", icon: <TrendingUp size={18} />,
        subItems: [
            { id: "Performance Cycle", label: "Performance Cycle", path: "/performance-cycles", adminOnly: true },
            { id: "Performance Rating", label: "Performance Rating", path: "/performance-ratings", adminOnly: true },
            { id: "Performance Template", label: "Performance Template", path: "/performance-templates", adminOnly: true },
            { id: "Review", label: " Review", path: "/review" },
            { id: "MyTeamReview", label: "My Team Review", path: "/my-team-review" },

        ],
    },
    {
        id: "MeetingRoomManagement",
        label: "Meeting Rooms",
        icon: <DoorOpen size={18} />,
        subItems: [
            {
                id: "Floors",
                label: "Floors",
                path: "/meeting-room/floors",
                adminOnly: true,
            },
            {
                id: "Amenities",
                label: "Amenities",
                path: "/meeting-room/amenities",
                adminOnly: true,
            },
            {
                id: "MeetingRooms",
                label: "Meeting Rooms",
                path: "/meeting-room/rooms",
                adminOnly: true,
            },
            {
                id: "BookMeetingRoom",
                label: "Book Meeting Room",
                path: "/meeting-room/book",
            },
            {
                id: "MyBookings",
                label: "My Bookings",
                path: "/meeting-room/my-bookings",
            },
            {
                id: "BookingCalendar",
                label: "Booking Calendar",
                path: "/meeting-room/calendar",
            },
            {
                id: "BookingReport",
                label: "Booking Report",
                path: "/meeting-room/report",
                adminOnly: true,
            },
        ],
    },
    { id: "Departments", label: "Departments", path: "/departments", icon: <Building2 size={18} />, adminOnly: true },
    { id: "Designations", label: "Designations", path: "/designations", icon: <Briefcase size={18} />, adminOnly: true },
    { id: "Courses", label: "Courses", path: "/courses", icon: <BookOpenText size={18} />, adminOnly: true },
    { id: "MyLearning", label: "My Learning", path: "/learning", icon: <GraduationCap size={18} /> },
    { id: "Reports", label: "Reports", path: "/reports", icon: <FileSpreadsheet size={18} />, adminOnly: true },
    { id: "ActivityLogs", label: "Activity Logs", path: "/activity-logs", icon: <History size={18} />, adminOnly: true },
    { id: "CompanyDocuments", label: "Company Documents", path: "/company-documents", icon: <FileText size={18} /> },
    {
    id: "settings",
    label: "Settings",
    icon: <Settings size={18} />,
    adminOnly: true,
    subItems: [
      {
        id: "company-information",
        label: "Company Information",

        path: "/company-information",
      }]
    },
    {
    id: "AIAssistant",
    label: "AI Assistant",
    path: "/ai-assistant",
    icon: <Bot size={18} />,
},
];

const findActiveSection = (pathname: string) => {
    for (const item of NAV_ITEMS) {
        if (item.path === pathname) {
            return { parent: null as NavItem | null, current: item as NavItem | NavSubItem };
        }
        const sub = item.subItems?.find((s) => s.path === pathname);
        if (sub) {
            return { parent: item, current: sub };
        }
    }
    return { parent: null, current: null };
};

const Layout: React.FC = () => {
    // const [isEmployeesOpen, setIsEmployeesOpen] = useState(false);
    // const [isLeaveOpen, setIsLeaveOpen] = useState(false);
    // const [isAttendanceOpen, setIsAttendanceOpen] = useState(false);
    // const [isPerformanceOpen, setIsPerformanceOpen] = useState(false);
    const [openMenu, setOpenMenu] = useState<string | null>(null);
    const [isCollapsed, setIsCollapsed] = useState(window.innerWidth < 1024);
    const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);
    const [isDesktop, setIsDesktop] = useState(window.innerWidth >= 768);
    const [isProfileOpen, setIsProfileOpen] = useState(false);
    const [isNotifOpen, setIsNotifOpen] = useState(false);
    const [notifications, setNotifications] = useState<NotificationItem[]>([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [profile, setProfile] = useState<MyProfile | null>(null);
    const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
    const [isChangePasswordModalOpen, setIsChangePasswordModalOpen] = useState(false);

    const dropdownRef = useRef<HTMLDivElement>(null);
    const notifRef = useRef<HTMLDivElement>(null);
    // IDs of notifications already in the list, used to drop duplicate live pushes.
    const seenNotificationIds = useRef(new Set<string>());
    const navigate = useNavigate();
    const location = useLocation();

    const { parent, current } = findActiveSection(location.pathname);

    const loadNotifications = async () => {
        try {
            const data = await getMyNotifications();
            data.notifications.forEach((n: NotificationItem) => seenNotificationIds.current.add(n.id));
            setNotifications(data.notifications);
            setUnreadCount(data.unreadCount);
        } catch (error) {
            console.error(error);
        }
    };

    const loadProfile = async () => {
        try {
            const response = await profileService.getMyProfile();
            if (response.success) {
                setProfile(response.data);
            }
        } catch (error) {
            console.error(error);
        }
    };

    useEffect(() => {
        loadProfile();
    }, []);
useEffect(() => {
    loadNotifications();

    const token = localStorage.getItem("token");

    if (!token) {
        return;
    }

    let connection: HubConnection | undefined;
    // Set on cleanup. React StrictMode runs mount -> cleanup -> mount before the
    // connection has finished starting, so without this flag the first (already
    // cleaned-up) mount would still attach its handler once start() resolves,
    // leaving two handlers on the shared connection and showing every
    // notification twice.
    let isCancelled = false;

    const handleNewNotification = (notification: NotificationItem) => {
        // Ignore a notification that's already shown.
        if (seenNotificationIds.current.has(notification.id)) return;
        seenNotificationIds.current.add(notification.id);

        setNotifications((prev) => [notification, ...prev]);
        setUnreadCount((prev) => prev + 1);
    };

    const connectSignalR = async () => {
        try {
            const conn = await startNotificationConnection(token);
            if (isCancelled) return;

            connection = conn;
            connection.on(
                "ReceiveNotification",
                handleNewNotification
            );
        } catch (error) {
            console.error("SignalR connection failed:", error);
        }
    };

    connectSignalR();

    return () => {
        isCancelled = true;
        connection?.off(
            "ReceiveNotification",
            handleNewNotification
        );

        stopNotificationConnection();
    };
}, []);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsProfileOpen(false);
            }
            if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
                setIsNotifOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);
    useLayoutEffect(() => {
        window.scrollTo({
            top: 0,
            left: 0,
            behavior: "auto", // or "smooth"
        });
    }, [location.pathname]);

    useEffect(() => {
        setIsMobileNavOpen(false);
    }, [location.pathname]);

    useEffect(() => {
        const handleResize = () => setIsDesktop(window.innerWidth >= 768);
        window.addEventListener("resize", handleResize);
        return () => window.removeEventListener("resize", handleResize);
    }, []);

    // On mobile the sidebar always renders as a full-width drawer, so icon-only
    // "collapsed" styling should only ever apply on desktop.
    const showIconOnly = isCollapsed && isDesktop;

    const handleNotificationClick = async (notification: NotificationItem) => {
        setIsNotifOpen(false);

        if (!notification.isRead) {
            setNotifications((prev) =>
                prev.map((n) => (n.id === notification.id ? { ...n, isRead: true } : n))
            );
            setUnreadCount((prev) => Math.max(0, prev - 1));

            try {
                await markNotificationAsRead(notification.id);
            } catch (error) {
                console.error(error);
            }
        }

        if (notification.link) {
            navigate(notification.link);
        }
    };

    const handleMarkAllAsRead = async () => {
        setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
        setUnreadCount(0);

        try {
            await markAllNotificationsAsRead();
        } catch (error) {
            console.error(error);
        }
    };

    useEffect(() => {
        if (parent?.id) {
            setOpenMenu(parent.id);
        }
    }, [parent?.id]);

    const handleLogout = async () => {
        try {
            await logout();
        } catch (error) {
            console.error(error);
        } finally {
            localStorage.removeItem("token");
            navigate("/login");
        }
    };

    const profileName = profile ? `${profile.firstName} ${profile.lastName}` : "";
    const profileDesignation = profile?.designationName ?? "";
    const profileInitials = profile
        ? `${profile.firstName?.[0] ?? ""}${profile.lastName?.[0] ?? ""}`.toUpperCase()
        : "";
    const profilePictureSrc = getMediaUrl(profile?.profilePictureUrl);

    const visibleNavItems = useMemo(() => {
        const isAdmin = profile?.role === "Admin" || profile?.role === "SuperAdmin";

        if (isAdmin) return NAV_ITEMS;

        return NAV_ITEMS
            .filter((item) => !item.adminOnly)
            .map((item) => {
                if (!item.subItems) return item;

                const subItems = item.subItems.filter((sub) => !sub.adminOnly);

                return { ...item, subItems };
            })
            .filter((item) => !item.subItems || item.subItems.length > 0);
    }, [profile?.role]);
    // const [isMeetingRoomOpen, setIsMeetingRoomOpen] = useState(false);

    // const openSectionState: Record<string, [boolean, (v: boolean) => void]> = {
    //     Employees: [isEmployeesOpen, setIsEmployeesOpen],
    //     LeaveManagement: [isLeaveOpen, setIsLeaveOpen],
    //     Attendance: [isAttendanceOpen, setIsAttendanceOpen],
    //     PerformanceManagement: [isPerformanceOpen, setIsPerformanceOpen],
    //     MeetingRoomManagement: [isMeetingRoomOpen, setIsMeetingRoomOpen],
    // };

    const contentRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        contentRef.current?.scrollTo({
            top: 0,
            behavior: "auto", // or "smooth"
        });
    }, [location.pathname]);

    return (
        <div className="h-dvh overflow-hidden flex flex-col bg-slate-50 dark:bg-slate-950 font-sans antialiased text-slate-900 dark:text-slate-100">

            {/* Top Bar */}
            <header className="h-16 shrink-0 bg-primary-600 flex items-center justify-between px-4 sm:px-6 sticky top-0 z-35 shadow-md">
                <div className="flex items-center gap-2">
                    <img src={hrmLogo} alt="HRM" className="h-10 w-auto object-contain" />
                    <button
                        onClick={() => {
                            setIsCollapsed(!isCollapsed);
                            setIsMobileNavOpen((prev) => !prev);
                        }}
                        className="p-2 rounded-lg text-white hover:bg-white/10 transition-colors"
                        title={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
                    >
                        <Menu size={22} strokeWidth={2.2} />
                    </button>
                </div>

                <div className="flex items-center gap-1 sm:gap-2 relative" ref={dropdownRef}>
                    <ThemeToggle />

                    <div className="relative" ref={notifRef}>
                        <button
                            type="button"
                            title="Notifications"
                            onClick={() => setIsNotifOpen(!isNotifOpen)}
                            className="relative p-2 rounded-lg text-white hover:bg-white/10 transition-colors"
                        >
                            <Bell size={20} />
                            {unreadCount > 0 && (
                                <span className="absolute top-1 right-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-rose-500 px-1 text-[9px] font-bold text-white ring-2 ring-primary-600">
                                    {unreadCount > 9 ? "9+" : unreadCount}
                                </span>
                            )}
                        </button>

                        {isNotifOpen && (
                            <div className="absolute top-14 right-0 w-80 max-h-[420px] flex flex-col bg-white dark:bg-slate-900 rounded-2xl shadow-xl border border-slate-100 dark:border-slate-800 overflow-hidden">
                                <div className="flex items-center justify-between px-4 py-3 border-b border-slate-50 dark:border-slate-800">
                                    <p className="font-semibold text-slate-800 dark:text-slate-100">Notifications</p>
                                    {unreadCount > 0 && (
                                        <button
                                            type="button"
                                            onClick={handleMarkAllAsRead}
                                            className="text-xs font-medium text-primary-600 hover:underline dark:text-primary-400"
                                        >
                                            Mark all as read
                                        </button>
                                    )}
                                </div>

                                <div className="flex-1 overflow-y-auto">
                                    {notifications.length === 0 ? (
                                        <div className="flex flex-col items-center justify-center gap-2 py-10 text-slate-400 dark:text-slate-500">
                                            <Bell size={22} />
                                            <span className="text-sm">You're all caught up</span>
                                        </div>
                                    ) : (
                                        notifications.map((notification) => (
                                            <button
                                                key={notification.id}
                                                type="button"
                                                onClick={() => handleNotificationClick(notification)}
                                                className={`w-full flex items-start gap-3 px-4 py-3 text-left border-b border-slate-100 dark:border-slate-800 last:border-b-0 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors ${notification.isRead ? "" : "bg-primary-50/50 dark:bg-primary-500/5"
                                                    }`}
                                            >
                                                <span
                                                    className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${notification.isRead ? "bg-transparent" : "bg-primary-600"
                                                        }`}
                                                />
                                                <div className="min-w-0 flex-1">
                                                    <p className={`text-sm truncate ${notification.isRead ? "text-slate-600 dark:text-slate-300" : "font-semibold text-slate-900 dark:text-slate-100"}`}>
                                                        {notification.title}
                                                    </p>
                                                    <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 mt-0.5">
                                                        {notification.message}
                                                    </p>
                                                    <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-1">
                                                        {formatTimeAgo(notification.createdAt)}
                                                    </p>
                                                </div>
                                            </button>
                                        ))
                                    )}
                                </div>
                            </div>
                        )}
                    </div>



                    <div className="w-px h-8 bg-white/20 mx-1" />

                    {/* User Avatar & Dropdown Trigger */}
                    <button
                        type="button"
                        className="flex items-center gap-2.5 pl-1.5 pr-2.5 py-1.5 rounded-xl hover:bg-white/10 transition-colors"
                        onClick={() => setIsProfileOpen(!isProfileOpen)}
                    >
                        {profilePictureSrc ? (
                            <img src={profilePictureSrc} alt={profileName} className="w-9 h-9 rounded-full object-cover shadow-sm" />
                        ) : (
                            <div className="w-9 h-9 rounded-full bg-white text-primary-600 flex items-center justify-center font-bold text-sm shadow-sm">
                                {profileInitials}
                            </div>
                        )}
                        <div className="text-sm text-left hidden sm:block">
                            <p className="font-semibold text-white leading-tight">{profileName}</p>
                            <p className="text-xs text-primary-100 leading-tight">{profileDesignation}</p>
                        </div>
                        <ChevronDown
                            size={16}
                            className={`text-primary-100 hidden sm:block transition-transform ${isProfileOpen ? "rotate-180" : ""}`}
                        />
                    </button>

                    {/* Dropdown Menu */}
                    {isProfileOpen && (
                        <div className="absolute top-14 right-0 w-64 bg-white dark:bg-slate-900 rounded-2xl shadow-xl border border-slate-100 dark:border-slate-800 overflow-hidden">
                            <div className="relative px-4 py-4 bg-primary-50 dark:bg-primary-500/10">
                                <div className="flex items-center gap-3">
                                    {profilePictureSrc ? (
                                        <img src={profilePictureSrc} alt={profileName} className="w-10 h-10 rounded-full object-cover shadow-sm ring-2 ring-white dark:ring-slate-900" />
                                    ) : (
                                        <div className="w-10 h-10 rounded-full bg-primary-600 text-white flex items-center justify-center font-bold text-sm shadow-sm ring-2 ring-white dark:ring-slate-900">
                                            {profileInitials}
                                        </div>
                                    )}
                                    <div className="min-w-0">
                                        <p className="font-semibold text-slate-800 dark:text-slate-100 truncate">{profileName}</p>
                                        <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{profileDesignation}</p>
                                    </div>
                                </div>
                            </div>
                            <div className="py-2">
                                {[
                                    { icon: <User size={16} />, label: "My Profile", onClick: () => { setIsProfileOpen(false); setIsProfileModalOpen(true); } },
                                    { icon: <Lock size={16} />, label: "Change Password", onClick: () => { setIsProfileOpen(false); setIsChangePasswordModalOpen(true); } },
                                ].map((menuItem, i) => (
                                    <button
                                        key={i}
                                        onClick={menuItem.onClick}
                                        className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-slate-50 dark:hover:bg-slate-800 text-sm text-slate-700 dark:text-slate-300 transition-colors"
                                    >
                                        <span className="text-slate-400 dark:text-slate-500">{menuItem.icon}</span>
                                        {menuItem.label}
                                    </button>
                                ))}
                            </div>
                            <div className="border-t border-slate-50 dark:border-slate-800 py-1">
                                <button
                                    onClick={handleLogout}
                                    className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-red-50 dark:hover:bg-red-500/10 text-sm text-red-500 transition-colors"
                                >
                                    <LogOut size={16} /> Logout
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </header>

            <div className="flex flex-1 min-h-0">

                {/* Mobile nav backdrop */}
                {isMobileNavOpen && (
                    <div
                        className="fixed inset-0 top-16 z-30 bg-black/40 md:hidden"
                        onClick={() => setIsMobileNavOpen(false)}
                    />
                )}

                {/* Sidebar */}
                <aside
                    className={`fixed left-0 top-16 bottom-0 z-40 w-[240px] bg-white dark:bg-slate-900 border-r border-slate-100 dark:border-slate-800 flex flex-col transition-transform duration-200 ${isMobileNavOpen ? "translate-x-0" : "-translate-x-full"
                        } md:static md:top-auto md:bottom-auto md:translate-x-0 md:shrink-0 md:transition-[width] ${isCollapsed ? "md:w-[76px]" : "md:w-[240px]"
                        }`}
                >

                    {/* Menu */}
                    <nav className="min-h-0 overflow-y-auto p-3 space-y-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                        {visibleNavItems.map((item) => {
                            if (!item.subItems) {
                                const isActive = current?.id === item.id;

                                return (
                                    <button
                                        key={item.id}
                                        onClick={() => navigate(item.path!)}
                                        title={showIconOnly ? item.label : undefined}
                                        className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-colors ${showIconOnly ? "justify-center" : ""} ${isActive
                                            ? "bg-primary-600 text-white font-semibold shadow-sm"
                                            : "text-slate-500 hover:bg-slate-50 dark:text-slate-400 dark:hover:bg-slate-800"
                                            }`}
                                    >
                                        {item.icon}
                                        {!showIconOnly && item.label}
                                    </button>
                                );
                            }

                            const isOpen = openMenu === item.id;
                            const isSectionActive = parent?.id === item.id;

                            const toggleOpen = () => {
                                if (showIconOnly) {
                                    setIsCollapsed(false);
                                }

                                setOpenMenu(prev => prev === item.id ? null : item.id);
                            };

                            return (
                                <div key={item.id} className="space-y-1">
                                    <button
                                        onClick={toggleOpen}
                                        title={showIconOnly ? item.label : undefined}
                                        className={`w-full flex items-center px-3 py-2.5 rounded-xl text-sm transition-colors ${showIconOnly ? "justify-center" : "justify-between"} ${isSectionActive
                                            ? "bg-primary-600 text-white font-medium shadow-sm"
                                            : "text-slate-500 hover:bg-slate-50 dark:text-slate-400 dark:hover:bg-slate-800"
                                            }`}
                                    >
                                        <div className="flex items-center gap-3">
                                            {item.icon}
                                            {!showIconOnly && item.label}
                                        </div>
                                        {!showIconOnly && (
                                            <ChevronDown
                                                size={16}
                                                className={`transition-transform ${isOpen ? "rotate-180" : ""} ${isSectionActive ? "text-white" : "text-slate-400 dark:text-slate-500"
                                                    }`}
                                            />
                                        )}
                                    </button>

                                    {!showIconOnly && isOpen && (
                                        <div className="ml-3 pl-2 border-l border-slate-100 dark:border-slate-800 space-y-1">
                                            {item.subItems.map((subItem) => {
                                                const isSubActive = current?.id === subItem.id;
                                                return (
                                                    <button
                                                        key={subItem.id}
                                                        onClick={() => navigate(subItem.path)}
                                                        className={`w-full text-left block px-2.5 py-2 rounded-lg text-xs font-medium transition-colors ${isSubActive
                                                            ? "text-primary-600 font-semibold bg-primary-50/60 dark:text-primary-400 dark:bg-primary-500/10"
                                                            : "text-slate-400 hover:text-slate-900 hover:bg-slate-50/50 dark:text-slate-500 dark:hover:text-slate-100 dark:hover:bg-slate-800/60"
                                                            }`}
                                                    >
                                                        {subItem.label}
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </nav>

                    {/* Logout */}
                    {/* <div className="p-4 border-t border-slate-100 dark:border-slate-800 shrink-0">
                        <button
                            className={`w-full flex items-center gap-3 px-4 py-3 text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-xl transition-colors ${isCollapsed ? "justify-center" : ""}`}
                            onClick={handleLogout}
                            title={isCollapsed ? "Logout" : undefined}
                        >
                            <LogOut size={18} />
                            {!isCollapsed && "Logout"}
                        </button>
                    </div> */}
                </aside>

                {/* Content */}
                <div className="flex-1 min-w-0 overflow-y-auto" ref={contentRef}>
                    <main className="p-4 sm:p-6 lg:p-8 max-w-[1600px] w-full mx-auto">
                        <Outlet />
                    </main>
                </div>
            </div>

            <MyProfileModal
                isOpen={isProfileModalOpen}
                onClose={() => setIsProfileModalOpen(false)}
                onUpdated={(updated) => setProfile(updated)}
            />
            <ChangePasswordModal
                isOpen={isChangePasswordModalOpen}
                onClose={() => setIsChangePasswordModalOpen(false)}
            />
        </div>
    );
};

export default Layout;

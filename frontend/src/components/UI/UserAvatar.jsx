import React from "react";
import { motion } from "framer-motion";
import PropTypes from "prop-types";
import cn from "../../utils/cn.util.js";

function UserAvatar({ name, size = "sm", className }) {
    const displayName = (name || "").trim();
    const firstLetter = displayName ? displayName.charAt(0).toUpperCase() : "";

    const isAi = displayName.toLowerCase() === "@ai" || displayName.toLowerCase() === "ai-bot" || displayName.toLowerCase() === "ai";

    // Generate green gradient from name hash
    let gradientStyle = {};
    if (displayName) {
        let hash = 0;
        for (let i = 0; i < displayName.length; i++) {
            hash = displayName.charCodeAt(i) + ((hash << 5) - hash);
        }
        hash = Math.abs(hash);
        const hue1 = (hash % 40) + 115; // 115 to 155 (Green-Teal HSL range)
        const hue2 = ((hash * 3) % 40) + 115;
        
        gradientStyle = {
            background: `linear-gradient(135deg, hsl(${hue1}, 70%, 22%) 0%, hsl(${hue2}, 80%, 10%) 100%)`,
            border: `1px solid hsl(${hue1}, 85%, 45%)`
        };
    } else {
        // Futuristic empty state placeholder (Join screen before name entered)
        gradientStyle = {
            background: "linear-gradient(135deg, #0a0a0a 0%, #020202 100%)",
            border: "1px solid rgba(0, 255, 102, 0.2)"
        };
    }

    const isLarge = size === "lg";

    return (
        <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", stiffness: 200, damping: 15 }}
            className={cn(
                "rounded-full flex items-center justify-center font-semibold text-white select-none relative overflow-hidden shrink-0",
                isLarge ? "size-32 text-4xl" : "size-8 text-sm",
                className
            )}
            style={gradientStyle}
        >
            {isAi ? (
                <svg
                    className={cn("text-[#00FF66] animate-pulse", isLarge ? "size-16" : "size-5")}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    viewBox="0 0 24 24"
                >
                    <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M9 17.25v1.007a3 3 0 01-.879 2.122L7.5 21h9l-.621-.621A3 3 0 0115 18.257V17.25m6-12V15a2.25 2.25 0 01-2.25 2.25H5.25A2.25 2.25 0 013 15V5.25m18 0A2.25 2.25 0 0018.75 3H5.25A2.25 2.25 0 003 5.25m18 0V12a2.25 2.25 0 01-2.25 2.25H5.25A2.25 2.25 0 013 12V5.25M9 9h.008v.008H9V9zm6 0h.008v.008H15V9zm-5.625 4.5h5.25"
                    />
                </svg>
            ) : displayName ? (
                <span>{firstLetter}</span>
            ) : (
                <svg
                    className={cn("text-[#00FF66] opacity-70", isLarge ? "size-14" : "size-4")}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    viewBox="0 0 24 24"
                >
                    <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z"
                    />
                </svg>
            )}
        </motion.div>
    );
}

UserAvatar.propTypes = {
    name: PropTypes.string,
    size: PropTypes.oneOf(["sm", "lg"]),
    className: PropTypes.string
};

export default UserAvatar;

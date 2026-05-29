import React, {useMemo} from "react";
import PropTypes from "prop-types";
import {motion} from "framer-motion";
import cn from "../../utils/cn.util.js";
import getEmoteIcon from "../../utils/emoteicon.util.js";
import SocketMessageConfig from "../../../../backend/socket-message-config.json";
import ImageView from "./ImageView.jsx";
import TextView from "./TextView.jsx";
import UserAvatar from "../UI/UserAvatar.jsx";


const variants = {
    parentBubble: {
        initial: {y: 10, opacity: 0},
        animate: {
            y: 0,
            opacity: 1,
            transition: {
                duration: 0.15,
                ease: "easeIn",
            }
        }
    }
}

function MessageBubble({ user, messageModel, onImageClick, onTextClick }) {

    const {isSender, emoteIcon} = useMemo(
        () => ({
            isSender: user.id === messageModel.senderId,
            emoteIcon: messageModel.type === SocketMessageConfig.type.TEXT && getEmoteIcon(messageModel.content)
        }),
        [messageModel]
    );

    const SystemMessage = () => {
        return (
            <span className={cn("text-xs text-center my-1 select-none font-mono tracking-wider",
                (messageModel.severity === SocketMessageConfig.severity.NORMAL || messageModel.severity === SocketMessageConfig.severity.NOTIFY) && "text-textSecondary/70",
                messageModel.severity === SocketMessageConfig.severity.ERROR && "text-red-400/80 drop-shadow-[0_0_8px_rgba(239,68,68,0.2)]",
                messageModel.severity === SocketMessageConfig.severity.WARN && "text-yellow-400/80 drop-shadow-[0_0_8px_rgba(234,179,8,0.2)]",
                messageModel.severity === SocketMessageConfig.severity.SUCCESS && "text-green-400/80 drop-shadow-[0_0_8px_rgba(34,197,94,0.2)]")}
            >
                {messageModel.content}
            </span>
        )
    };

    const UserMessage = () => {
        return (
            <div className={cn(
                "flex w-auto md:max-w-[80%] my-3",
                isSender ? "flex-col items-end gap-1.5 self-end ms-8" : "gap-3 items-start self-start me-16"
            )}>
                {!isSender && <UserAvatar name={messageModel.senderName} size="sm" className="cursor-default border border-[#00FF66]/20" />}
                
                <div className={cn("flex flex-col gap-1.5", isSender && "items-end self-end")}>
                    <span
                        className={cn("block text-xs select-none tracking-wider", isSender ? "text-[#00FF66]/70 font-mono font-medium" : "text-textSecondary")}
                    >
                        {isSender ? "you" : messageModel.senderName}
                    </span>
                    {
                        messageModel.type === SocketMessageConfig.type.TEXT
                            ? emoteIcon
                                ? <ImageView imageUrl={emoteIcon.url} isEmote={true}/>
                                : <TextView message={messageModel.content} onTextClick={onTextClick}
                                            className={cn(isSender 
                                                ? "rounded-l-xl rounded-br-xl !bg-[#00FF66]/8 border border-[#00FF66]/20 shadow-[0_0_15px_rgba(0,255,102,0.03)] text-white" 
                                                : "rounded-r-xl rounded-bl-xl border border-colorSurfaceLight/80 !bg-colorSurface"
                                            )}/>
                            : <ImageView imageUrl={URL.createObjectURL(new Blob([messageModel.content]))}
                                         onClick={onImageClick}/>
                    }
                </div>
            </div>
        );
    };

    return (
        <motion.div className="flex flex-col w-full" variants={variants.parentBubble} initial={"initial"} animate={"animate"}>
            {
                messageModel.senderId === SocketMessageConfig.sender.SYSTEM
                    ? <SystemMessage/>
                    : <UserMessage/>
            }
        </motion.div>
    );
}

MessageBubble.propTypes = {
    user: PropTypes.object.isRequired,
    messageModel: PropTypes.object.isRequired,
    onImageClick: PropTypes.func,
    onTextClick: PropTypes.func
};

export default React.memo(MessageBubble, (prevProps, nextProps) => {
    return prevProps.messageModel === nextProps.messageModel && prevProps.user.id === nextProps.user.id
});

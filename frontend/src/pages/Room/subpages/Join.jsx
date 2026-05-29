import {useEffect, useRef, useState} from "react";
import PropTypes from "prop-types";
import {useNavigate} from "react-router-dom";
import {motion} from "framer-motion";
import Button from "../../../components/UI/Button.jsx";
import Loader from "../../../components/Loader.jsx";
import useCustomToast from "../../../hooks/useCustomToast.jsx";
import UserAvatar from "../../../components/UI/UserAvatar.jsx";

const variants = {
    initial: {
        y: 60,
        opacity: 0,
    },
    final: {
        y: 0,
        opacity: 1,
        transition: {
            duration: 0.6,
            ease: "anticipate",
        },
    }
}

function Join({ socket, roomId }) {

    const navigate = useNavigate();
    const usernameRef = useRef(null);
    const [user, setUser] = useState({name: "", avatar: ""});
    const [localRoomId, setLocalRoomId] = useState(roomId || "");
    const [showLoader, setShowLoader] = useState(false);
    const { CustomToastModal, showToast } = useCustomToast();

    // Sync localRoomId if roomId prop updates externally
    useEffect(() => {
        setLocalRoomId(roomId || "");
    }, [roomId]);

    const handleJoinRoomClick = () => {
        if (!localRoomId || localRoomId.length < 2) {
            showToast("Enter a valid Room ID");
            return;
        }
        if (user.name && user.name.length >= 2) {
            setShowLoader(true);
            
            // Sync route and navigate upon clicking join
            navigate(`/room/${localRoomId}`, { replace: true });
            
            socket.actions.joinRoom(localRoomId, user.name, user.avatar, (res) => {
                if (!res.success) {
                    setShowLoader(false);
                    showToast(res.message);
                }
            });
        } else {
            showToast("Enter your username");
        }
    }

    const handleInputChange = (e) => {
        setUser(prev => ({
            ...prev,
            name: e.target.value.toString().toLowerCase(),
        }));
    }


    return (
        showLoader
            ? <Loader />
            : <div className="relative flex justify-center items-center h-full w-full">

                <CustomToastModal/>

                {/* Flat, clean dark card container without glowing/neon shadows */}
                <motion.div variants={variants} initial="initial" animate="final"
                            className="relative flex flex-col items-center justify-center px-7 py-8 min-w-80 bg-[#0c0c0c] border border-colorSurfaceLight rounded-2xl text-sm shadow-2xl">

                    {/* Integrated dynamic cyber initials avatar - flat clean styling */}
                    <UserAvatar name={user.name} size="lg" className="absolute z-[2] -top-16 border border-colorSurfaceLight" />

                    <label htmlFor="roomId" className="text-textSecondary text-start w-full inline-block mt-16 font-mono uppercase tracking-widest text-[10px]">Room Id</label>
                    <input id="roomId"
                           className="w-full px-3 py-2 mt-1.5 text-base sm:text-sm rounded-md border border-colorSurfaceLight bg-colorSurfaceVariant text-textPrimary outline-none focus:border-[#00FF66]/30 transition-all duration-200 font-mono"
                           type="text"
                           required={true}
                           onChange={(e) => {
                               const val = e.target.value.toString().toLowerCase().replace(/[^a-zA-Z0-9_-]/g, "");
                               setLocalRoomId(val);
                           }}
                           value={localRoomId}/>

                    <label htmlFor="username" className="text-textSecondary text-start w-full inline-block mt-4 font-mono uppercase tracking-widest text-[10px]">Username</label>
                    <input ref={usernameRef}
                           id="username"
                           className="w-full px-3 py-2 mt-1.5 mb-3 text-base sm:text-sm rounded-md border border-colorSurfaceLight bg-colorSurfaceVariant text-textPrimary outline-none focus:border-[#00FF66]/30 transition-all duration-200"
                           type="text" placeholder="john"
                           required={true}
                           onInput={handleInputChange}
                           value={(user && user.name.toLowerCase()) || ""}
                           onKeyDown={(e) => e.key.toString().toLowerCase() === "enter" && handleJoinRoomClick()}/>

                    <Button className="w-full my-3.5 !text-black font-semibold"
                            label="Join"
                            effect={{ click: { scale: 0.95 } }}
                            onClick={handleJoinRoomClick}/>

                </motion.div>
            </div>
    )
}

Join.propTypes = {
    socket: PropTypes.object.isRequired,
    roomId: PropTypes.string.isRequired
}

export default Join;
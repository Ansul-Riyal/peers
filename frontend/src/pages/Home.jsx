import {useLocation, useNavigate} from "react-router-dom";
import {generate} from "random-words";

import Footer from "../components/UI/Footer.jsx";
import Button from "../components/UI/Button.jsx";
import MainBackground from "../components/Backgrounds/MainBackground.jsx";
import {useEffect} from "react";

function Home() {

    const { search } = useLocation()
    const navigate = useNavigate();

    const handleCreateRoomClick = async () => {
        const roomId = await generate({exactly: 1, maxLength: 6});
        navigate(`/room/${roomId}`, { replace: true });
    }

    useEffect(() => {
        const roomId = search ? search.slice(1) : null;
        if (roomId && /^[a-zA-Z0-9_]+$/.test(roomId)) {
            navigate(`/room/${roomId}`, { replace: true });
        }
    }, [search]);

    return (
        <MainBackground className="flex flex-col justify-center items-center size-full">
            <main className="flex flex-col size-full justify-center items-center gap-2 px-5 sm:px-9 select-none">

                {/* Headline Section - Clean hacker monospace style */}
                <div className="font-mono font-bold tracking-tight overflow-hidden flex flex-wrap justify-start sm:justify-center items-center gap-x-4 w-full
                text-[36px] sm:text-[5vw] md:text-[4vw] uppercase">
                    <h1 className="text-white">
                        Connect.
                    </h1>
                    <h1 className="text-[#00FF66]">
                        Chat.
                    </h1>
                    <h1 className="text-white/40">
                        Disconnect.
                    </h1>
                </div>

                {/* Description Section - Terminal prompt output style */}
                <p className="text-xs sm:text-sm font-mono text-start sm:text-center text-textSecondary leading-relaxed w-full sm:max-w-custom md:max-w-custom2 mt-2" >
                    &gt; SECURE EPHEMERAL CHAT ROOMS. NO SIGN-UPS. DISCONNECT ANYTIME.
                </p>

                {/* Button Section - Flat terminal bracket button style */}
                <div className="flex mt-8 justify-start w-full sm:justify-center" >
                    <Button
                        label="[ Create Room ]"
                        effect={{click: {scale: 0.98}, hover: {}}}
                        onClick={handleCreateRoomClick}
                        className="!bg-transparent hover:!bg-[#00FF66]/10 !border border-[#00FF66] !text-[#00FF66] font-mono px-8 py-3 rounded-none font-semibold transition-all duration-200"
                    />
                </div>
            </main>
            <Footer/>
        </MainBackground>
    );
}

export default Home;
import PropTypes from "prop-types";
import cn from "../../utils/cn.util.js";

function MainBackground({ children, className }) {
    return (
        <section className="relative size-full overflow-hidden bg-black">
            {/* Cyber Grid Background */}
            <div 
                className="absolute inset-0 pointer-events-none opacity-20"
                style={{
                    backgroundImage: `
                        linear-gradient(to right, rgba(0, 255, 102, 0.08) 1px, transparent 1px),
                        linear-gradient(to bottom, rgba(0, 255, 102, 0.08) 1px, transparent 1px)
                    `,
                    backgroundSize: '40px 40px',
                    maskImage: 'radial-gradient(ellipse at center, black, transparent 80%)',
                    WebkitMaskImage: 'radial-gradient(ellipse at center, black, transparent 80%)'
                }}
            />

            {/* Main Content */}
            <div className={cn("relative z-[2]", className)}>
                {children}
            </div>
        </section>
    );
}

MainBackground.propTypes = {
    children: PropTypes.node.isRequired,
    className: PropTypes.string,
};

export default MainBackground;

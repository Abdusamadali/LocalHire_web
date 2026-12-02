
import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, Home } from "lucide-react";

import notFoundAnimation from "../../assets/404-animation.gif";

function NotFound() {
    const shouldReduceMotion = useReducedMotion();

    const fadeUp = {
        hidden: { opacity: 0, y: shouldReduceMotion ? 0 : 25 },
        visible: {
            opacity: 1,
            y: 0,
            transition: {
                duration: shouldReduceMotion ? 0 : 0.6,
                ease: "easeOut",
            },
        },
    };

    return (
        <main className="min-h-screen bg-background text-foreground
                         flex items-center justify-center px-6 py-12
                         overflow-hidden">

            <div className="w-full max-w-2xl flex flex-col items-center
                            text-center">

                {/* Animated illustration */}
                <motion.div
                    initial={{ opacity: 0, scale: 0.85 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{
                        duration: shouldReduceMotion ? 0 : 0.7,
                        ease: "easeOut",
                    }}
                    className="w-full max-w-sm mb-6"
                >
                    <motion.img
                        src={notFoundAnimation}
                        alt="Page not found illustration"
                        className="w-full h-auto object-contain"
                        animate={
                            shouldReduceMotion
                                ? {}
                                : { y: [0, -10, 0] }
                        }
                        transition={{
                            duration: 3,
                            repeat: Infinity,
                            ease: "easeInOut",
                        }}
                    />
                </motion.div>

                {/* 404 heading */}
                <motion.h1
                    variants={fadeUp}
                    initial="hidden"
                    animate="visible"
                    className="text-7xl sm:text-8xl font-extrabold
                               tracking-tight"
                >
                    404
                </motion.h1>

                {/* Description */}
                <motion.h2
                    variants={fadeUp}
                    initial="hidden"
                    animate="visible"
                    transition={{ delay: 0.15 }}
                    className="text-2xl sm:text-3xl font-bold mt-3"
                >
                    Page not found
                </motion.h2>

                <motion.p
                    variants={fadeUp}
                    initial="hidden"
                    animate="visible"
                    transition={{ delay: 0.25 }}
                    className="text-muted mt-3 max-w-md"
                >
                    Looks like you've taken a wrong turn.
                    The page you're looking for doesn't exist
                    or may have been moved.
                </motion.p>

                {/* Action buttons */}
                <motion.div
                    variants={fadeUp}
                    initial="hidden"
                    animate="visible"
                    transition={{ delay: 0.4 }}
                    className="flex flex-col sm:flex-row gap-3 mt-8"
                >
                    <Link
                        to="/"
                        className="inline-flex items-center justify-center
                                   gap-2 px-6 py-3 rounded-xl
                                   bg-primary text-white font-semibold
                                   hover:opacity-90 transition-opacity"
                    >
                        <Home size={18} />
                        Back to Home
                    </Link>

                    <button
                        onClick={() => window.history.back()}
                        className="inline-flex items-center justify-center
                                   gap-2 px-6 py-3 rounded-xl
                                   border border-border font-semibold
                                   hover:bg-surface transition-colors"
                    >
                        <ArrowLeft size={18} />
                        Go Back
                    </button>
                </motion.div>

                {/* Footer */}
                <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.7 }}
                    className="text-sm text-muted mt-12"
                >
                    © {new Date().getFullYear()} LocalHire.
                    Connecting local workers and employers.
                </motion.p>

            </div>
        </main>
    );
}

export default NotFound;

export default function Loader() {
    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950">
            <div className="relative">
                {/* outer spinning ring */}
                <div className="w-16 h-16 rounded-full border-4 border-slate-800 border-t-teal-500 animate-spin" />

                {/* inner pulsing logo */}
                <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-400 to-pink-500 flex items-center justify-center text-slate-900 text-xs font-bold animate-pulse">
                        N
                    </div>
                </div>
            </div>

            {/* Loading text with shimmer */}
            <div className="absolute bottom-1/3 text-slate-400 font-medium tracking-widest text-xs uppercase animate-pulse">
                Initializing NeoFlow
            </div>
        </div>
    );
}

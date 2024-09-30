

export default function Arrangementer() {
    const linjer = ["TP", "MH", "EMIL", "SK", "HYB"]
    const arrangementer = ["Company A", "Company B", "Company C", "Company D", "Company E"];

    return (
        <div className="flex flex-col items-center m-8 border-2 rounded-lg min-h-screen">
            <div className="flex flex-row space-x-4 mt-4">
                {linjer.map((l, key) => (
                    <button key={key} className="rounded-full p-4 border-4 hover:bg-slate-100">
                        {l}
                    </button>
                ))}
            </div>

            <div className="flex flex-col space-y-4 mt-8 w-full items-center">
                {arrangementer.map((arrangement, index) => (
                    <div
                        key={index}
                        className="rounded-lg border-4 p-4 border-gray-300 text-center"
                        style={{ width: '42.857%', paddingTop: '1rem', paddingBottom: '1rem' }} // 3/7 width
                    >
                        {arrangement}
                    </div>
                ))}
            </div>
            
        </div>
    )
}

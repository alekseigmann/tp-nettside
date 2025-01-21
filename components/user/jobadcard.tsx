import { Company, Jobad } from "@/app/global"
import { Separator } from "../ui/separator"
import { Button } from "../ui/button"
import { Input } from "../ui/input"


type jobadcardprops = {
    jobad: Jobad
    company: Company
}

const Jobadcard = ({jobad, company}: jobadcardprops) => {
    return (
        <div className="flex flex-col w-full items-center rounded-lg p-4 m-4">
            <div className="flex flex-col relative w-1/2 bg-white rounded-lg shadow-md p-4">
                <div className="flex flex-row justify-between px-8">
                    <div>
                        <p>Stilling hos:</p>
                        <h1 className="text-header font-semibold">{company.company_name}</h1>
                    </div>
                    <img className="w-28 h-28" src={company.logo_url} alt="" />
                </div>
                
                <Separator></Separator>

                <h2 className="text-xl font-semibold mt-4">{jobad.header}</h2>
                <div className="flex flex-row space-x-2 my-2 mt-4">
                    <p className="font-semibold">Frist:</p>     
                    <p>{new Date(jobad.deadline)
                            .toLocaleDateString("no-NO", {
                                day: "2-digit",
                                month: "2-digit",
                                year: "numeric",
                            })}</p>
                </div>
                <div className="flex flex-row space-x-2 my-2">
                    <p className="font-semibold">Stillingstype:</p>     
                    <p>{jobad.position}</p>
                </div>
                <div className="flex flex-row space-x-2 my-2">
                    <p className="font-semibold">Sted:</p>     
                    <p>{jobad.location}</p>
                </div>

                <p className="font-semibold mb-2">Årstrinn:</p>
                <div className="flex flex-row space-x-1">
                    <p className={`flex rounded-full w-6 h-6 items-center justify-center ${jobad.year_level.includes(1) ? 'bg-tpPink' : 'bg-slate-300'}`}>1</p>
                    <p className={`flex rounded-full w-6 h-6 items-center justify-center ${jobad.year_level.includes(2) ? 'bg-tpPink' : 'bg-slate-300'}`}>2</p>
                    <p className={`flex rounded-full w-6 h-6 items-center justify-center ${jobad.year_level.includes(3) ? 'bg-tpPink' : 'bg-slate-300'}`}>3</p>
                    <p className={`flex rounded-full w-6 h-6 items-center justify-center ${jobad.year_level.includes(4) ? 'bg-tpPink' : 'bg-slate-300'}`}>4</p>
                    <p className={`flex rounded-full w-6 h-6 items-center justify-center ${jobad.year_level.includes(5) ? 'bg-tpPink' : 'bg-slate-300'}`}>5</p>
                </div>
                    
                <Button className="absolute bottom-4 right-4">Søk her!</Button>
            </div>

            <div className="flex flex-col relative w-1/2 bg-white rounded-lg shadow-md p-4 mt-4">
                <h1 className="font-semibold text-lg mb-4">Om stillingen:</h1>
                <p>{jobad.description}</p>  

                <Separator className="my-4"></Separator>

                <h1 className="font-semibold text-lg mb-4">Om bedriften:</h1>
                <p>{company.description}</p>  

            </div>


        </div>
    )
}

export default Jobadcard;
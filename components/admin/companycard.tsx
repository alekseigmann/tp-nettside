import { Company, CompanyContact } from "@/app/global";
import { Button } from "../ui/button";
import { Separator } from "../ui/separator";
import { Input } from "../ui/input";



type companycardprops = {
    company: Company,
    contacts: CompanyContact[], 
}


const Companycard = ({company, contacts}: companycardprops) => {


    return (
        <div className="flex flex-col ">

            <div className="flex flex-col border rounded-xl space-y-4 w-full sm:w-1/2 md:w-1/2 lg:w-1/3 p-4 shadow-lg">
                <img className="" src={company.logo_url} alt={`${company.name} Logo`} width={200} height={200} />
                <div className="flex flex-row space-x-2">
                    <p className="font-semibold">Bedriftsnavn:</p>
                    <p>{company.company_name}</p>
                </div>
                <div className="flex flex-row space-x-2">
                    <p className="font-semibold">Org.nr:</p>
                    <p>{company.org_number}</p>
                </div>
            </div>

            <div className="flex flex-row justify-between rounded-2xl mt-8 px-8 py-4 space-x-8 w-full sm:w-1/2 md:w-1/2 lg:w-1/3">
                <Button className="bg-tpPink">Endre bedrift</Button>
                <Button className="bg-tpPink">Legg ut annonse</Button>
                <Button className="bg-tpPink">Slett</Button>
            </div>


            {/* Company information and contactpersons */}
            <div className="flex flex-row w-full h-4/3 p-2 space-x-4 mt-8">

                <div className="flex flex-col w-1/2 space-y-8 bg-white">

                    <h1 className="text-2xl font-semibold">Bedriftsinfo</h1>
                    <div className="flex flex-row items-center space-x-4">
                        <p className="w-1/4">Status:</p>
                        <Input className="w-2/3"></Input>
                    </div>

                    <div className="flex flex-row items-center space-x-4">
                        <p className="w-1/4">Adresse:</p>
                        <Input className="w-2/3"></Input>
                    </div>

                    <div className="flex flex-row items-center space-x-4">
                        <p className="w-1/4">Beskrivelse:</p>
                        <Input className="w-2/3"></Input>
                    </div>

                    <div className="flex flex-row items-center space-x-4">
                        <p className="w-1/4">Tp ansvarlig:</p>
                        <Input className="w-2/3"></Input>
                    </div>

                </div>

                <div className="mt-4 bg-tpPink w-[2px] text-tpPink"/>

                <div className="flex flex-col w-1/2 bg-white ml-4">
                        <h1 className="text-2xl font-semibold">Kontaktperson</h1>

                        <div className="flex flex-row items-center space-x-4 mt-8">
                            <p className="w-1/4">Navn:</p>
                            <Input className="w-2/3"></Input>
                        </div>

                        <div className="flex flex-row items-center space-x-4 mt-4">
                            <p className="w-1/4">Tlf:</p>
                            <Input className="w-2/3"></Input>
                        </div>

                        <div className="flex flex-row items-center space-x-4 mt-4">
                            <p className="w-1/4">Epost:</p>
                            <Input className="w-2/3"></Input>
                        </div>

                        <div className="flex items-center justify-center w-full mt-4">
                            <p>Lagt inn: mm.dd.åå</p>
                        </div>

                        <h2 className="text-xl font-semibold mt-10"> Tidligere kontaktpersoner:</h2>
                        
                        <div>Halla</div>
                        <div>Halla</div>
                        <div>Halla</div>

                </div>

            </div>

            <div className="flex flex-col w-full mt-16">
                    <h1 className="text-2xl font-semibold">Kommentarfelt</h1>
            </div>

        </div>
        
    )
}

export default Companycard;
import { Tpmember } from "@/app/global";

type Medarbeidereprops = {
    tpmembers: Tpmember[],
}

const Medarbeidere = ({tpmembers}: Medarbeidereprops) => {

    console.log("i medari"+tpmembers);
 

    return (
        <div className="bg-red-100  h-screen ml-10 m-10 p-4">
            <div className="flex flex-col justify-between space-x-4 text-black mb-4">
                {tpmembers.map(member => (
                    <img className="w-24" src={member.picture_url} alt="" />
                ))}
            </div>
        </div>
    );
}

export default Medarbeidere;
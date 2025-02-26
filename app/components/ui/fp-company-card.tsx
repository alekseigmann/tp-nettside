

type Companycard = {
    dateDay : string,
    date : number,
    company : string,
    
}

const Card = ({dateDay,date, company} : Companycard) => {

    
    function dateToString ({ date }: Companycard): string {
        return "Her kommer Dato i tekst";

    }
    
    return (
        <div className="flex flex-col h-3/4 w-full rounded-lg shadow border-2 border-black">

         <div className="rounded-t-lg flex flex-row justify-center items-center h-4/5 bg-white">
            {company}
         </div>

         <div className="flex flex-col justify-center rounded-b-lg h-1/5 bg-tpBlue">
            
            <div className="flex flex-col text-tpCream">
                
                <div className="flex flex-row justify-center font-bold text-xl">{dateDay}</div>
                <div className="flex flex-row justify-center font-bold text-xl">{date}</div>
              
               

               
        
            </div>
         
         </div>
        
        </div>
        )
}
export default Card;
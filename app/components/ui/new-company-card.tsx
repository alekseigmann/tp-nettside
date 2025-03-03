import Link from "next/link"



type NewCompanycard = {
    dateDay : string,
    date : number,
    company : string,
    time : number,
    place : string,
    food : string, 
}

const Card = ({dateDay,date, company, time, place, food} : NewCompanycard) => {

    return (
        <div className="flex flex-col bg-white rounded-3xl w-full h-3/4 pt-4">
            
            <div className= "flex flex-row h-1/4 items-center justify-center bg-transparent">
            {/* Må legge til funksjon her for å hente bilde for å stemme overns med arrangement */}
                <img src="../logoerKA/dnv_trans.png" alt= "Logo" className = "w-full h-full object-contain"/> 

            </div>
            
            <div className= "flex flex-row items-center h-1/5 justify-center bg-transparent font-bold text-tpBlue text-2xl">
                {dateDay}

            </div>
            
            <div className= "flex flex-row bg-transparent h-1/5 justify-center ">
                
                <div className="flex flex-row bg-transparent w-1/3 p-5 justify-center">

                    <div className="flex flex-row bg-transparent w-1/3 ">
                        <img src="../icons/cutlery.png" alt= "icon" className = "w-full h-full object-contain"/>

                    </div>

                    <div className="flex flex-row bg-transparent w-1/2 text-medium text-tpBlue font-semi my-1">
                        {food}

                    </div>


                </div>

                <div className="flex flex-row bg-transparent w-1/3 p-5 jusitfy-center">

                    <div className="flex flex-row bg-transparent w-1/3 ">
                        <img src="../icons/time.png" alt= "icon" className = "w-full h-full object-contain"/>

                    </div>

                    <div className="flex flex-row bg-transparent w-1/2 text-medium text-tpBlue font-semi my-1">
                        {time}

                    </div>



                </div>

            </div>

            <div className="flex flex-row justify-center bg-transparent h-1/5">
            
                <div className="flex flex-row bg-transparent w-1/3 p-5 justify-center">
                    
                    <div className="flex flex-row bg-transparent w-1/3 ">
                        <img src="../icons/pin.png" alt= "icon" className = "w-full h-full object-contain"/>

                    </div>

                    <div className="flex flex-row bg-transparent w-1/2 text-medium text-tpBlue font-semi my-1">
                        {place}

                    </div>

                </div>

                <div className="flex flex-row bg-transparent w-1/3 p-5 justify-center">

                    <div className="flex flex-row bg-transparent w-1/3 ">
                        <img src="../icons/calendar.png" alt= "icon" className = "w-full h-full object-contain"/>

                    </div>

                    <div className="flex flex-row bg-transparent w-2/3 text-medium text-tpBlue font-semi my-1">
                        {date}

                    </div>

                </div>
                
            </div>

            <div className="flex flex-row justify-center items-center bg-red-400 h-1/5 bg-transparent">
                <Link  href={'arrangementer'} className="flex flex-row bg-tpBlue w-2/3 h-1/2 items-center font-bold justify-center text-white rounded-lg">
                    Meld deg på
                </Link>
                
                
            </div>


        </div>

    )

}

export default Card;
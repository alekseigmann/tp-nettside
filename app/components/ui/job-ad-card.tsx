


type Adcard = {
    company : string,
    deadline : number,
    title : string,

}

const Card = ({company, deadline, title} : Adcard) => {

    return (
        <div className="flex flex-row h-1/4 bg-grey-100 rounded-lg  shadow-lg">

            <div className="flex flex-col w-1/4 items-center justify-center text-tpCream">
                <img src="/logoer-KA/dnv_trans.png" alt= "DNV logo" className = "object-contain"/>

            </div>

            <div className="flex flex-col w-3/4 py-5 text-xl my-5 text-black">
                
                <div className="flex flex-row h-1/2 justify-left font-semibold items-center">
                    {title}
                </div>

                <div className="flex flex-row h-1/2 justify-left font-semibold items-center">
                    {deadline}
                </div>

            </div>
        
        </div>
    )


}
export default Card;
import { Footer } from "../components/Footer";
import { createClient } from "@/utils/supabase/server";
import { redirect } from 'next/navigation'
import { Student } from "@/app/global"
import Companycard from "../components/ui/fp-company-card";
import Adcard from "../components/ui/job-ad-card";
import NewCompanycard from "../components/ui/new-company-card";
import Link from "next/link"
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/app/components/ui/carousel"

// export default async function Home() {
//   const supabase = createClient();

//   const { data, error } = await supabase.auth.getUser();
//   // if (error || !data?.user) {
//   //   redirect('/login')
//   // }

//   const { data: student, error: studenterror } = await supabase
//     .from("students")
//     .select("*")
//     .eq("id", data.user ? data.user.id : null)
//     .single();
//   if (studenterror) {
//     console.log("eroorrrr");
//   }

//   return (
//     <div className="flex flex-col space-y-4 min-h-screen">
//       <p>{data.user ? data.user.id : null}</p>
//       <p>{student ? student.role : ""}</p>
//     </div>
//   );
// }






export default async function Home() {
  const supabase = createClient()

  const { data, error } = await supabase.auth.getUser()
  // if (error || !data?.user) {
  //   redirect('/login')
  // }

  const {data: student, error: studenterror} = await supabase.from('students').select('*').eq("id", data.user ? data.user.id : null).single()
  if(studenterror) {
    console.log("eroorrrr")
  }
  
  return (
    <>
{/* TEKNOLOGIPORTEN */}
    <div className="flex flex-col h-screen ">

      <div className="flex flex-col h-1/6 w-screen px-10 ">
      
        <div className="flex flex-row justify-left h-3/5 ">
          <img src="../logo/tp_helmork.png" alt= "TP logo" className = "w-96 object-contain"/>

        </div>
        <div className="flex flex-row justify-left h-2/5 font-bold lg:text-2xl md:text-xl text-tpBlue">
          NTNUs største multidisiplinære bedriftskontakt
        </div>

      </div>

      <div className="flex flex-row h-5/6 p-10 py-10">

        <div className="flex flex-col w-3/5 bg-red-200 rounded-3xl mx-10 " style={{backgroundImage: `url('/pagecontent/forsidebilde_hvit.jpg')`, backgroundSize: "cover", backgroundPosition: "center", backgroundRepeat: "no-repeat"}}>
          

        </div>

        <div className="flex flex-col w-2/5 justify-content gap-y-10 ">

          <div className="flex flex-row h-1/2 bg-blue-100  rounded-3xl" style={{ backgroundImage: `url('/logo/Akerdagen.JPG')`, backgroundSize: "cover", backgroundPosition: "center", backgroundRepeat: "no-repeat" }}>
            

          </div>

          <div className="flex flex-col h-1/2  bg-red-200  rounded-3xl" style={{ backgroundImage: `url('/logo/Kakestand.JPG')`, backgroundSize: "cover", backgroundPosition: "center", backgroundRepeat: "no-repeat" }}>
            
          </div>


        </div>

      </div>



    </div>

{/* Karusell */}
    <div className="flex flex-col h-screen w-screen bg-cover bg-center" style={{ backgroundImage: `url('/pagecontent/forsidebilde_hvit.jpg')` }}>

      <div className= "flex flex-col h-1/6 my-10 justify-center items-center ">  
        <h1 className= "text-black font-extrabold text-4xl">Kommende arrangementer</h1>
      </div>

      <div className="flex flex-col h-4/6 m-10 p-5 ">

      <Carousel 
      className="w-full ">
        <CarouselContent className="w-full flex flex-row gap-0">
          <CarouselItem className="flex flex-row lg:basis-1/3 md:basis-1/2 items-center justify-center">
            <NewCompanycard company={'DNV'} dateDay={"Mandag"} date={10112024} time={1730} place={"S7"} food={"Fire fine"} ></NewCompanycard>
          </CarouselItem>
          <CarouselItem className="flex lg:basis-1/3 md:basis-1/2 items-center justify-center">
            <NewCompanycard company={'DNV'} dateDay={"Tirsdag"} date={200122025} time={1730} place={"R1"} food={"Graffi"} ></NewCompanycard>
          </CarouselItem>
          <CarouselItem className="flex flex-row lg:basis-1/3 md:basis-1/2 items-center justify-center">
            <NewCompanycard company={'DNV'} dateDay={"Onsdag"} date={20012025} time={1730} place={"R1"} food={"Graffi"} ></NewCompanycard>
          </CarouselItem>
          <CarouselItem className="flex flex-row lg:basis-1/3 md:basis-1/2 items-center justify-center">
            <NewCompanycard company={'DNV'} dateDay={"Torsdag"} date={20012025} time={1730} place={"R1"} food={"Graffi"} ></NewCompanycard>
          </CarouselItem>
        </CarouselContent>
        <CarouselPrevious />
        <CarouselNext />
      </Carousel>   

      </div>

    </div>

{/* Stillingsannonser og reklame for bedrifter */}

    <div className="flex flex-row h-screen w-screen">

      <div className="flex flex-col w-1/2  justify-center pl-20 pr-10 py-10 bg-gray-100">

        <div className="flex flex-col h-full bg-white justify-between pt-10 rounded-l-3xl shadow ">

          <div className="flex flex-row w-full mx-10 justify-left items-center">
            <h1 className="text-black font-extrabold text-4xl">Stillingsannonser</h1>  
          </div>      

          <div className="flex flex-col h-full pt-15 space-y-5  py-5 px-10 pb-10 ">
            <Adcard company={'DNV'} deadline={11112024} title={'Internship Summer 2025'} ></Adcard>
            <Adcard company={'DNV'} deadline={11112024} title={'CEO'} ></Adcard>
            <Adcard company={'DNV'} deadline={11112024} title={'CEO'} ></Adcard>
         

          </div>

        </div>

      </div>

      <div className="flex flex-col w-1/2 bg-gray-100 py-10 pl-10 pr-20">
      
        <div className="flex flex-col h-full justify-between rounded-r-3xl shadow bg-white">
          
          
          <div className="flex flex-col w-full h-1/3 bg-red-200">
              <div className="flex flex-col justify-normal bg-red-300">
                <h1 className="text-black font-extrabold text-2xl mt-10 m-7">Ukens bedrift</h1>
              <div className="px-10 ">
                  <Companycard company={'Ukens bedrift'} dateDay="mandag" date={22222}></Companycard> 
                </div>
              </div>

              <div className="flex flex-col w-[95%] justify-normal ">
                <h1 className="text-black font-extrabold text-2xl ml-7">Våre sammarbeidspartnere</h1>
                <div className="flex flex-row w-full justify-between items-center space-x-8">
                  <img src="/logoer-KA/dnv_trans.png" alt= "DNV Logo" className = "w-72 object-contain"/>
                  <img src="/logoer-KA/aboveit_black.png" alt= "aboveit Logo" className = "w-1/4 h-auto object-contain mt-8"/>
                  <img src="/logoer-KA/EY_logo_2.png" alt= "EY Logo" className = "w-24 h-auto object-contain mb-8"/>

                </div>

                <div className="flex flex-row w-full justify-center items-center space-x-8 mt-10">
                  <img src="/logoer-KA/BaneNOR_logo_cropped.png" alt= "BaneNOR Logo" className = "w-40 h-auto object-contain"/>
                  <img src="/logoer-KA/freyr_logo.png" alt= "Freyr Logo" className = "w-44 h-auto mb-2 object-contain"/>
                  <img src="/logoer-KA/equinor_logo.png" alt= "Equinor Logo" className = "w-44 h-auto mb-8 object-contain"/>
                  
            
                </div>
                
              
              </div>

              <div className="flex flex-col w-[90%] justify-normal bg-green-200">
                <h1 className="text-black font-extrabold text-2xl mt-10 ml-7">For bedrifter / kontakt oss (knapper)</h1>
              
              </div>
          </div>
        
        
        
        </div>
 
      </div>
     


      </div>
    </>
  );
}
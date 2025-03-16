type url = {
  url: String,
}

export default function Undergrupper({url}:url) {
    return (
      <div className="flex flex-col bg-purple-500 min-h-screen p-6 space-y-6 pr-20 text-[#0F2535]">
       <p>{url}</p>
        <div className="bg-red-500 p-6 rounded-lg shadow-lg">
          <h1 className="text-4xl font-bold mb-4">Undergrupper i Teknologiporten</h1>
          <p>
            Her kan du lese mer om hva det innebærer å være en del av de forskjellige undergruppene i Teknologiporten.
          </p>
        </div>
  
        <div className="bg-pink-100 p-6 rounded-lg shadow-md flex-col items-center gap-4">
          <div>
            <h1 className="text-2xl font-bold">Styret</h1>
            <p className="mb-6">
              I styret sitter Teknologiportens leder, nestleder og personalansvarlig, samt seks undergruppeledere. Hovedoppgaven til styret er å sørge for den daglige driften av organisasjonen.
            </p>
            <img src={url + "/styret.jpg"} alt="Styret" className="rounded-lg shadow-lg" />          </div>
        </div>

        <div className="bg-pink-100 p-6 rounded-lg shadow-md flex-col items-center gap-4">
          <div>
            <h1 className="text-2xl font-bold">IT-gods</h1>
            <p className="mb-6">
            Som IT-utvikler jobber du kontinuerlig med drift og utvikling av Teknologiportens nettside, app og tekniske systemer. Stillingen er en ypperlig sjanse til å få praktisk erfaring med MVC-rammeverket Django, Python, JavaScript, og andre programmeringsspråk. Det stilles ingen krav til forkunnskaper, selv om det selvfølgelig ikke teller negativt med litt erfaring innen programmering. Det viktigste er å vise engasjement for å lære sinnsykt mye nytt og spennende!            </p>
          <img src="/logo/it.jpg" alt="Styret" className="rounded-lg shadow-lg" />
          </div>
        </div>

        <div className="bg-pink-100 p-6 rounded-lg shadow-md flex-col items-center gap-4">
          <div>
            <h1 className="text-2xl font-bold">Styret</h1>
            <p className="mb-6">
              I styret sitter Teknologiportens leder, nestleder og personalansvarlig, samt seks undergruppeledere. Hovedoppgaven til styret er å sørge for den daglige driften av organisasjonen.
            </p>
          <img src="/logo/styret (1).jpg" alt="Styret" className="rounded-lg shadow-lg" />
          </div>
        </div>
  
        
      </div>
    );
  }
type url = {
    url: String,
  }
  
  export default function Undergrupper({url}:url) {
      return (
        <div>
  
          <div className="bg-pink-100 p-6 rounded-lg shadow-md flex-col items-center gap-4">
            <div>
              <h1 className="text-2xl font-bold">Styret</h1>
              <p className="mb-6">
                I styret sitter Teknologiportens leder, nestleder og personalansvarlig, samt seks undergruppeledere. Hovedoppgaven til styret er å sørge for den daglige driften av organisasjonen.
              </p>
            <img src="/public/logo/styret (1).jpg" alt="Styret" className="rounded-lg shadow-lg" />
            </div>
          </div>
    
          
        </div>
      );
    }
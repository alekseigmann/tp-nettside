import { Briefcase, Building } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface CareerStatsHeaderProps {
  totalJobs?: number;
  uniqueCompanies?: number;
}

export const CareerStatsHeader = ({
  totalJobs = 0,
  uniqueCompanies = 0,
}: CareerStatsHeaderProps) => {
  // Format numbers with thousand separators
  const formatNumber = (num: number) => {
    return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  };

  return (
    <div className="w-full pt-28 pb-16 lg:pt-36 lg:pb-24 bg-white">
      <div className="container mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
          <div className="flex gap-4 flex-col items-start">
            <div>
              <Badge className="bg-primary/10 text-primary hover:bg-primary/20 transition-colors">
                Karriere
              </Badge>
            </div>
            <div className="flex gap-2 flex-col">
              <h2 className="text-xl md:text-3xl md:text-5xl tracking-tighter lg:max-w-xl font-regular text-left">
                Finn din neste karrieremulighet
              </h2>
              <p className="text-lg lg:max-w-sm leading-relaxed tracking-tight text-muted-foreground text-left">
                Vi kobler studenter og nyutdannede med de beste bedriftene i
                Norge. Utforsk våre stillingsannonser og ta det neste steget i
                karrieren din.
              </p>
            </div>
          </div>
          <div className="flex justify-center items-center">
            <div className="grid grid-cols-2 gap-8 w-full">
              <div className="flex flex-col items-center">
                <Briefcase className="w-8 h-8 mb-4 text-primary" />
                <div className="flex flex-col items-center">
                  <span className="text-5xl font-bold text-primary">
                    {formatNumber(totalJobs)}
                  </span>
                  <p className="text-lg text-muted-foreground mt-2">
                    Stillingsannonser
                  </p>
                </div>
              </div>
              <div className="flex flex-col items-center">
                <Building className="w-8 h-8 mb-4 text-primary" />
                <div className="flex flex-col items-center">
                  <span className="text-5xl font-bold text-primary">
                    {formatNumber(uniqueCompanies)}
                  </span>
                  <p className="text-lg text-muted-foreground mt-2">
                    Bedrifter
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CareerStatsHeader;

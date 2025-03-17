import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function PenaltyRules() {
  return (
    <Card className="mb-8">
      <CardHeader>
        <CardTitle>Retningslinjer for prikker</CardTitle>
        <CardDescription>Informasjon om prikkesystemet</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div>
            <h3 className="font-medium mb-2">Du får prikk dersom:</h3>
            <ul className="list-disc pl-6 space-y-1">
              <li>
                Du melder deg av arrangementet senere enn klokken 00.00 samme
                dag som arrangementet og ingen fra venteliste fyller din plass.
              </li>
              <li>Du ikke møter opp på arrangementet</li>
            </ul>
          </div>
          <div>
            <h3 className="font-medium mb-2">Konsekvenser:</h3>
            <p>
              Dersom du får 10 prikker medfører dette utestengelse fra våre
              arrangementer i fire måneder.
            </p>
          </div>
          <div>
            <h3 className="font-medium mb-2">Unntak:</h3>
            <p>
              Blir du syk på arrangementsdagen eller av annen gyldig grunn ikke
              kan møte opp, send mail til arrangementsansvarlig, du vil da ikke
              få prikk.
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

import {
  Html,
  Head,
  Preview,
  Body,
  Container,
  Img,
  Text,
} from "@react-email/components";

export default function SupportConfirmationEmail({
  userName,
  caseType,
  inquiry,
}: {
  userName: string;
  caseType: string;
  inquiry: string;
}) {
  return (
    <Html>
      <Head />
      <Preview>Vi har svart på din supportsak</Preview>
      <Body style={{ backgroundColor: "#f4f4f4", padding: "20px" }}>
        <Container
          style={{
            backgroundColor: "#fff",
            padding: "40px",
            borderRadius: "8px",
          }}
        >
          <Img
            src="https://wbvqhlhkrjfsqradtgxa.supabase.co/storage/v1/object/public/images/company_logo/teknologiporten.jpg"
            width="120"
            alt="Teknologiporten logo"
          />
          <Text style={{ fontSize: "18px", margin: "20px 0" }}>
            Hei {userName},
          </Text>
          <Text>
            Vi har svart på din supportsak (<strong>{caseType}</strong>). Du kan
            se svaret under <strong>Dine saker</strong> på <em>Min side</em>.
          </Text>
          <Text style={{ marginTop: "20px" }}>
            <strong>Din opprinnelige melding:</strong>
            <br />
            {inquiry}
          </Text>
          <Text style={{ fontSize: "12px", color: "#999", marginTop: "30px" }}>
            Med vennlig hilsen,
            <br />
            Supportteamet – Teknologiporten
          </Text>
        </Container>
      </Body>
    </Html>
  );
}

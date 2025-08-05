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
      <Preview>Vi har mottatt henvendelsen din</Preview>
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
            alt="Logo"
          />
          <Text style={{ fontSize: "18px", margin: "20px 0" }}>
            Hei {userName},
          </Text>
          <Text>
            Vi har mottatt henvendelsen din og vil behandle den så snart som
            mulig.
          </Text>
          <Text>
            <strong>Type:</strong> {caseType}
            <br />
            <strong>Melding:</strong> {inquiry}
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


import {
  Heading,
  Text,
  Section,
  Hr,
} from "@react-email/components";

import { EmailLayout } from "../components/EmailLayout";
import {
  emailTheme,
  emailFont,
  emailDisplayFont,
} from "../components/theme";

type RequestedDocument = {
  name: string;
  reason: string;
  instructions?: string;
};

type CompanyDocumentsRequestEmailProps = {
  contactName: string;
  companyName: string;
  applicationReference: string;
  documents: RequestedDocument[];
};

export default function CompanyDocumentsRequestEmail({
  contactName,
  companyName,
  applicationReference,
  documents,
}: CompanyDocumentsRequestEmailProps) {
  return (
    <EmailLayout
      preview={`Additional documents are required for the ${companyName} application.`}
    >
      <Text
        style={{
          color: emailTheme.accent,
          fontFamily: emailFont,
          fontSize: "10px",
          fontWeight: "700",
          letterSpacing: "2px",
          textTransform: "uppercase",
          margin: "0 0 16px",
        }}
      >
        Action required
      </Text>

      <Heading
        style={{
          color: emailTheme.text,
          fontFamily: emailDisplayFont,
          fontSize: "29px",
          fontWeight: "bold",
          lineHeight: "38px",
          letterSpacing: "-0.7px",
          margin: "0 0 20px",
        }}
      >
        A little more information is needed.
      </Heading>

      <Text
        style={{
          color: emailTheme.muted,
          fontFamily: emailFont,
          fontSize: "14px",
          lineHeight: "24px",
          margin: "0 0 18px",
        }}
      >
        Hello {contactName},
      </Text>

      <Text
        style={{
          color: emailTheme.text,
          fontFamily: emailFont,
          fontSize: "14px",
          lineHeight: "24px",
          margin: "0 0 20px",
        }}
      >
        We've reviewed the application submitted for{" "}
        <strong>{companyName}</strong>. Before we can continue the
        verification process, we need you to provide some additional
        documents.
      </Text>

      {/* Application reference */}
      <Section
        style={{
          backgroundColor: emailTheme.background,
          border: `1px solid ${emailTheme.border}`,
          borderRadius: "10px",
          padding: "15px 18px",
          margin: "0 0 25px",
        }}
      >
        <Text
          style={{
            color: emailTheme.muted,
            fontFamily: emailFont,
            fontSize: "10px",
            fontWeight: "700",
            letterSpacing: "1.2px",
            textTransform: "uppercase",
            margin: "0 0 6px",
          }}
        >
          Application reference
        </Text>

        <Text
          style={{
            color: emailTheme.primary,
            fontFamily: emailFont,
            fontSize: "13px",
            fontWeight: "700",
            margin: 0,
          }}
        >
          {applicationReference}
        </Text>
      </Section>

      {/* Requested documents */}
      <Text
        style={{
          color: emailTheme.text,
          fontFamily: emailFont,
          fontSize: "12px",
          fontWeight: "700",
          margin: "0 0 14px",
        }}
      >
        Documents requested ({documents.length})
      </Text>

      {documents.map((document, index) => (
        <Section
          key={index}
          style={{
            backgroundColor: emailTheme.surface,
            border: `1px solid ${emailTheme.border}`,
            borderRadius: "11px",
            padding: "18px",
            margin: "0 0 13px",
          }}
        >
          <table
            cellPadding="0"
            cellSpacing="0"
            role="presentation"
            style={{ width: "100%" }}
          >
            <tbody>
              <tr>
                <td
                  style={{
                    width: "30px",
                    verticalAlign: "top",
                  }}
                >
                  <div
                    style={{
                      width: "25px",
                      height: "25px",
                      backgroundColor: emailTheme.background,
                      borderRadius: "7px",
                      color: emailTheme.primary,
                      fontFamily: emailFont,
                      fontSize: "12px",
                      fontWeight: "700",
                      lineHeight: "25px",
                      textAlign: "center" as const,
                    }}
                  >
                    {index + 1}
                  </div>
                </td>

                <td style={{ verticalAlign: "top" }}>
                  <Text
                    style={{
                      color: emailTheme.text,
                      fontFamily: emailDisplayFont,
                      fontSize: "17px",
                      fontWeight: "bold",
                      lineHeight: "24px",
                      margin: "0 0 12px",
                    }}
                  >
                    {document.name}
                  </Text>

                  <Text
                    style={{
                      color: emailTheme.accent,
                      fontFamily: emailFont,
                      fontSize: "10px",
                      fontWeight: "700",
                      letterSpacing: "1px",
                      textTransform: "uppercase",
                      margin: "0 0 5px",
                    }}
                  >
                    Why we need it
                  </Text>

                  <Text
                    style={{
                      color: emailTheme.muted,
                      fontFamily: emailFont,
                      fontSize: "12px",
                      lineHeight: "20px",
                      margin: "0 0 13px",
                    }}
                  >
                    {document.reason}
                  </Text>

                  {document.instructions && (
                    <>
                      <Hr
                        style={{
                          borderColor: emailTheme.border,
                          borderWidth: "1px 0 0",
                          margin: "0 0 12px",
                        }}
                      />

                      <Text
                        style={{
                          color: emailTheme.primary,
                          fontFamily: emailFont,
                          fontSize: "10px",
                          fontWeight: "700",
                          letterSpacing: "1px",
                          textTransform: "uppercase",
                          margin: "0 0 5px",
                        }}
                      >
                        Upload instructions
                      </Text>

                      <Text
                        style={{
                          color: emailTheme.muted,
                          fontFamily: emailFont,
                          fontSize: "12px",
                          lineHeight: "20px",
                          margin: 0,
                        }}
                      >
                        {document.instructions}
                      </Text>
                    </>
                  )}
                </td>
              </tr>
            </tbody>
          </table>
        </Section>
      ))}

      {/* Next step */}
      <Section
        style={{
          backgroundColor: "#FFF0E8",
          borderRadius: "11px",
          padding: "18px 20px",
          margin: "25px 0 0",
        }}
      >
        <Text
          style={{
            color: emailTheme.text,
            fontFamily: emailFont,
            fontSize: "12px",
            fontWeight: "700",
            margin: "0 0 8px",
          }}
        >
          What happens next?
        </Text>

        <Text
          style={{
            color: emailTheme.muted,
            fontFamily: emailFont,
            fontSize: "12px",
            lineHeight: "21px",
            margin: 0,
          }}
        >
          Sign in to your VeriMark company account and visit your
          application page to upload the requested documents. Once
          submitted, your application can continue through the review
          process.
        </Text>
      </Section>

      <Hr
        style={{
          borderColor: emailTheme.border,
          borderWidth: "1px 0 0",
          margin: "25px 0 18px",
        }}
      />

      <Text
        style={{
          color: emailTheme.muted,
          fontFamily: emailFont,
          fontSize: "12px",
          lineHeight: "20px",
          margin: "0 0 5px",
        }}
      >
        Thank you for your cooperation.
      </Text>

      <Text
        style={{
          color: emailTheme.primary,
          fontFamily: emailFont,
          fontSize: "12px",
          fontWeight: "700",
          margin: 0,
        }}
      >
        VeriMark Administration
      </Text>
    </EmailLayout>
  );
}

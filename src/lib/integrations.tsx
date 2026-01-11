import { GoogleIcon } from "@/icons/GoogleIcon";
import { InstagramIcon } from "@/icons/InstagramIcon";

type Props = {
  title: string;
  description: string;
  icon: React.ReactNode;
  strategy: "INSTAGRAM" | "CRM";
};

export const INTEGRATION_CARDS: Props[] = [
  {
    title: "Connect Instagram",
    description: "Connect your Instagram Business account to publish content, manage comments, and messages automatically.",
    icon: <InstagramIcon />,
    strategy: "INSTAGRAM",
  },
  {
    title: "Connect Salesforce",
    description: "Sync customer data and leads with Salesforce CRM for seamless workflow automation.",
    icon: <GoogleIcon />,
    strategy: "CRM",
  },
];

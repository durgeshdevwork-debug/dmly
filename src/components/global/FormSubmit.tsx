"use client";

import { useFormStatus } from "react-dom";
import { Button } from "../ui/button";

type FormSubmitProps = {
  children?: React.ReactNode;
  loadingText?: string;
  className?: string;
};

const FormSubmit = ({ children = "Submit", loadingText = "Loading...", className }: FormSubmitProps) => {
  const { pending } = useFormStatus();

  return (
    <Button
      type="submit"
      className={className}
      disabled={pending}
    >
      {pending ? loadingText : children}
    </Button>
  );
};

export default FormSubmit;

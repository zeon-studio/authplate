import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { emailOtp } from "@/lib/auth/auth-client";
import { cn } from "@/lib/utils/shadcn";
import { useEffect, useState } from "react";

export function OtpTimer({
  email,
  type,
  className,
}: {
  email: string;
  type: "email-verification" | "forget-password";
  className?: string;
}) {
  const [minutes, setMinutes] = useState(2);
  const [seconds, setSeconds] = useState(59);

  const [isPending, setIsPending] = useState(false);

  const resendOtp = async () => {
    await emailOtp.sendVerificationOtp(
      { email, type },
      {
        onRequest: () => setIsPending(true),
        onSuccess: () => {
          setIsPending(false);
          setMinutes(2);
          setSeconds(59);
          toast.success("OTP Sent!");
        },
        onError: (ctx) => {
          setIsPending(false);
          toast.error(ctx.error.message || "Something went Wrong!");
        },
      },
    );
  };

  useEffect(() => {
    const interval = setInterval(() => {
      if (seconds > 0) {
        setSeconds(seconds - 1);
      }

      if (seconds === 0) {
        if (minutes === 0) {
          clearInterval(interval);
        } else {
          setSeconds(59);
          setMinutes(minutes - 1);
        }
      }
    }, 1000);

    return () => {
      clearInterval(interval);
    };
  });

  return (
    <>
      <div
        className={cn("flex justify-between items-center absolute", className)}
      >
        {(seconds > 0 || minutes > 0) && (
          <p>
            Time Remaining: {minutes < 10 ? `0${minutes}` : minutes}:
            {seconds < 10 ? `0${seconds}` : seconds}
          </p>
        )}
        <Button
          type="button"
          variant="link"
          className="ml-auto cursor-pointer"
          disabled={minutes !== 0 || seconds !== 0 || isPending}
          onClick={resendOtp}
        >
          Resend
        </Button>
      </div>
    </>
  );
}

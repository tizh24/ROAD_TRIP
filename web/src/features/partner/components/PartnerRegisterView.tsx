"use client";
import { notify } from "@/lib/notify";

import { useEffect, useState } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { getPartnerApplication, submitPartnerApplication, type PartnerApplication } from "@/features/partner/api/partner";
import ApplicationForm, { type ApplicationInput } from "./register/ApplicationForm";
import { ApprovedNotice, PendingNotice, RejectedNotice } from "./register/ApplicationNotices";

/** /partner/register: shows the current application state and the form when applying (or re-applying) is allowed. */
export default function PartnerRegisterView() {
  const [application, setApplication] = useState<PartnerApplication | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    getPartnerApplication()
      .then((app) => {
        if (active) setApplication(app);
      })
      .catch(() => {
        // Not signed in or the service is down: the form is still shown and submission reports the real error.
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSubmit = async (input: ApplicationInput) => {
    try {
      setApplication(await submitPartnerApplication(input));
      notify.success("Đã gửi hồ sơ đối tác. Chúng tôi sẽ phản hồi qua email.");
    } catch (err) {
      notify.error("Không thể gửi hồ sơ đăng ký.", { cause: err });
    }
  };

  if (loading) {
    return (
      <div className="page-stack px-[var(--space-page)] py-[var(--space-section)] lg:px-0 lg:py-0" aria-busy="true" aria-label="Đang tải">
        <Skeleton className="h-24 rounded-2xl" />
        <Skeleton className="h-96 rounded-2xl" />
      </div>
    );
  }

  const canApply = !application || application.status === "NONE" || application.status === "REJECTED";

  return (
    <div className="page-stack px-[var(--space-page)] py-[var(--space-section)] lg:px-0 lg:py-0">
      <header className="glass p-5">
        <h1 className="text-title">Đăng ký đối tác kinh doanh</h1>
        <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground">
          Hợp tác cùng Tripz để đưa dịch vụ lưu trú, nhà hàng, tour trải nghiệm và thuê xe đến du khách trên mỗi chặng hành trình.
        </p>
      </header>

      {application?.status === "APPROVED" && <ApprovedNotice application={application} />}
      {application?.status === "PENDING" && <PendingNotice application={application} />}
      {application?.status === "REJECTED" && <RejectedNotice application={application} />}
      {canApply && <ApplicationForm initial={application} onSubmit={handleSubmit} />}
    </div>
  );
}

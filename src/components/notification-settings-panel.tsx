"use client";

import { useEffect, useMemo, useState } from "react";

import { Button } from "@/components/ui/button";
import { FormError } from "@/components/ui/dialog";
import {
  disablePushNotifications,
  enablePushNotifications,
  getPushNotificationsStatus,
  sendPushNotificationsTest,
  type PushNotificationsState,
} from "@/lib/push-notifications";

type UiStatus =
  | "checking"
  | "unsupported"
  | "permission-denied"
  | "disabled"
  | "enabled";

function statusLabel(status: UiStatus): string {
  switch (status) {
    case "checking":
      return "Checking";
    case "unsupported":
      return "Not available";
    case "permission-denied":
      return "Blocked";
    case "disabled":
      return "Off";
    case "enabled":
      return "On";
    default:
      return "Checking";
  }
}

function toUiStatus(value: PushNotificationsState["status"]): UiStatus {
  if (value === "permission-denied") {
    return "permission-denied";
  }

  return value;
}

export function NotificationSettingsPanel() {
  const [status, setStatus] = useState<UiStatus>("checking");
  const [statusBusy, setStatusBusy] = useState(true);
  const [enablePending, setEnablePending] = useState(false);
  const [disablePending, setDisablePending] = useState(false);
  const [testPending, setTestPending] = useState(false);
  const [feedbackError, setFeedbackError] = useState<string | null>(null);
  const [feedbackSuccess, setFeedbackSuccess] = useState<string | null>(null);

  const anyPending = enablePending || disablePending || testPending;

  const statusDescription = useMemo(() => {
    if (status === "checking") {
      return "Checking this device.";
    }

    if (status === "unsupported") {
      return "This browser does not support notifications. On iPhone, add HomeCart to your home screen first.";
    }

    if (status === "permission-denied") {
      return "Notifications are blocked. Allow them for HomeCart in your browser settings, then reload this page.";
    }

    if (status === "disabled") {
      return "Get reminders about high-priority items on this device.";
    }

    return "This device gets reminders about high-priority items.";
  }, [status]);

  async function refreshStatus(showBusy = false) {
    if (showBusy) {
      setStatusBusy(true);
    }

    try {
      const currentStatus = await getPushNotificationsStatus();
      setStatus(toUiStatus(currentStatus.status));
    } catch (error: unknown) {
      setStatus("unsupported");
      setFeedbackError(
        error instanceof Error
          ? error.message
          : "Unable to determine notification status.",
      );
    } finally {
      if (showBusy) {
        setStatusBusy(false);
      }
    }
  }

  useEffect(() => {
    let cancelled = false;

    const loadInitialStatus = async () => {
      try {
        const currentStatus = await getPushNotificationsStatus();

        if (cancelled) {
          return;
        }

        setStatus(toUiStatus(currentStatus.status));
      } catch (error: unknown) {
        if (cancelled) {
          return;
        }

        setStatus("unsupported");
        setFeedbackError(
          error instanceof Error
            ? error.message
            : "Unable to determine notification status.",
        );
      } finally {
        if (!cancelled) {
          setStatusBusy(false);
        }
      }
    };

    void loadInitialStatus();

    return () => {
      cancelled = true;
    };
  }, []);

  async function handleEnable() {
    if (enablePending) {
      return;
    }

    setFeedbackError(null);
    setFeedbackSuccess(null);
    setEnablePending(true);

    try {
      await enablePushNotifications();
      setFeedbackSuccess("Notifications are on.");
      await refreshStatus(true);
    } catch (error: unknown) {
      const message =
        error instanceof Error
          ? error.message
          : "Unable to enable notifications right now.";
      setFeedbackError(message);

      if (message.toLowerCase().includes("blocked")) {
        setStatus("permission-denied");
      }
    } finally {
      setEnablePending(false);
    }
  }

  async function handleDisable() {
    if (disablePending) {
      return;
    }

    setFeedbackError(null);
    setFeedbackSuccess(null);
    setDisablePending(true);

    try {
      const disabled = await disablePushNotifications();

      if (disabled) {
        setFeedbackSuccess("Notifications are off.");
      } else {
        setFeedbackSuccess("Notifications were already off.");
      }

      await refreshStatus(true);
    } catch (error: unknown) {
      setFeedbackError(
        error instanceof Error
          ? error.message
          : "Unable to disable notifications right now.",
      );
    } finally {
      setDisablePending(false);
    }
  }

  async function handleSendTest() {
    if (testPending) {
      return;
    }

    setFeedbackError(null);
    setFeedbackSuccess(null);
    setTestPending(true);

    try {
      const counts = await sendPushNotificationsTest();

      if (counts.sent === 0) {
        setFeedbackError(
          "The test could not be delivered. Turn notifications off and on, then try again.",
        );
      } else {
        setFeedbackSuccess("Test notification sent.");
      }

      await refreshStatus(true);
    } catch (error: unknown) {
      setFeedbackError(
        error instanceof Error
          ? error.message
          : "Unable to send test notification right now.",
      );
    } finally {
      setTestPending(false);
    }
  }

  return (
    <section className="mt-4 rounded-2xl border bg-card p-5 shadow-sm sm:p-6">
      <div className="flex items-center justify-between gap-4">
        <h2 className="font-semibold">Notifications</h2>
        <span
          aria-live="polite"
          className={`rounded-full px-2.5 py-1 text-xs font-medium ${
            status === "enabled"
              ? "bg-brand-soft text-brand-strong"
              : "bg-muted text-muted-foreground"
          }`}
        >
          {statusBusy ? "Checking" : statusLabel(status)}
        </span>
      </div>
      <p className="mt-1 text-sm text-muted-foreground">{statusDescription}</p>

      <div className="mt-4 empty:hidden">
        <FormError message={feedbackError} />
        {feedbackSuccess && (
          <p role="status" className="mb-4 text-sm font-medium text-brand-strong">
            {feedbackSuccess}
          </p>
        )}
        {status === "disabled" && (
          <Button
            onClick={() => void handleEnable()}
            disabled={statusBusy || anyPending}
          >
            {enablePending ? "Turning on..." : "Turn on notifications"}
          </Button>
        )}
        {status === "enabled" && (
          <div className="flex flex-wrap gap-2">
            <Button
              variant="outline"
              onClick={() => void handleSendTest()}
              disabled={statusBusy || anyPending}
            >
              {testPending ? "Sending..." : "Send a test"}
            </Button>
            <Button
              variant="outline"
              onClick={() => void handleDisable()}
              disabled={statusBusy || anyPending}
            >
              {disablePending ? "Turning off..." : "Turn off"}
            </Button>
          </div>
        )}
      </div>
    </section>
  );
}

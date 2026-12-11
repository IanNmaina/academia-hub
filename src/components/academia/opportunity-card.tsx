import { Link } from "@tanstack/react-router";
import { ArrowUpRight, Bookmark, CalendarDays, GraduationCap, MapPin } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useAccount } from "./auth";
import { djangoApi, djangoConfigured } from "../../lib/django-api";
import { formatDeadline, type Opportunity } from "../../lib/opportunities";
export function OpportunityCard({ item }: { item: Opportunity }) {
  const { session } = useAccount();
  const client = useQueryClient();
  const save = useMutation({
    mutationFn: () =>
      djangoApi("student/saved-scholarships/", {
        method: "POST",
        token: session?.token ?? "",
        data: { scholarship: item.id },
      }),
    onSuccess: () => client.invalidateQueries({ queryKey: ["dashboard"] }),
  });
  return (
    <article className="opportunity-card">
      <div className="card-top">
        <div className={`provider-mark ${item.tone}`}>{item.initials}</div>
        <span className="funding-label">{item.funding}</span>
        {session && djangoConfigured ? (
          <button
            className="save-button"
            aria-label={`Save ${item.title}`}
            disabled={save.isPending || save.isSuccess}
            onClick={() => save.mutate()}
          >
            <Bookmark size={19} />
          </button>
        ) : (
          <Link to="/sign-in" className="save-button" aria-label={`Sign in to save ${item.title}`}>
            <Bookmark size={19} />
          </Link>
        )}
      </div>
      <p className="provider-name">{item.provider}</p>
      <h3>
        <Link to="/scholarships/$id" params={{ id: item.id }}>
          {item.title}
        </Link>
      </h3>
      <div className="card-meta">
        <span>
          <MapPin size={14} />
          {item.country}
        </span>
        <span>
          <GraduationCap size={15} />
          {item.level}
        </span>
      </div>
      <p className="card-description">{item.description}</p>
      <div className="card-bottom">
        <span>
          <CalendarDays size={15} />
          {formatDeadline(item.deadline)}
        </span>
        <Link to="/scholarships/$id" params={{ id: item.id }}>
          View Opportunity <ArrowUpRight size={15} />
        </Link>
      </div>
      {item.is_sample !== false && (
        <span className="sample-label">Illustrative opportunity · Not a verified listing</span>
      )}
      {save.isSuccess && (
        <span role="status" className="sample-label">
          Saved to your dashboard.
        </span>
      )}
      {save.error && (
        <span role="alert" className="sample-label">
          {save.error.message}
        </span>
      )}
    </article>
  );
}

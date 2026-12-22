import { useState } from "react";
import { Users, Crown, UserPlus, ChevronDown } from "lucide-react";
import { useApp } from "../../context/useApp";
import Modal from "../common/Modal";

export default function Groups({ compact = false }) {
  const { mine, groups, students, user, dispatch } = useApp();
  const [open, setOpen] = useState(false);
  const [error, setError] = useState("");
  const name = (id) => students.find((s) => s.id === id)?.name;
  if (mine) return <Team name={name} />;
  const invited = (g) => g.invites?.includes(user.id);
  const count = groups.filter(invited).length;
  return (
    <>
      <button
        className={compact ? "btn" : "btn bg-white text-pine"}
        onClick={() => setOpen(true)}
      >
        <Users size={18} />
        Create or join a group
        {count > 0 && !compact && (
          <span className="bg-pine text-white rounded-full px-2">
            {count} {count === 1 ? "invitation" : "invitations"}
          </span>
        )}
      </button>
      {open && (
        <Modal title="Course groups" onClose={() => setOpen(false)}>
          <div className="text-left text-sm">
            <p className="text-slate-600">
              Join one group per course. Joining shares its past
              acknowledgements and clears your other requests and invitations.
            </p>
            {[...groups]
              .sort((a, b) => Number(!!invited(b)) - Number(!!invited(a)))
              .map((g) => {
                const act = (type) => dispatch({ type, id: g.id });
                return (
                  <section key={g.id} className="rounded-xl bg-mist p-4 my-3">
                    <h3 className="font-bold text-base">{g.name}</h3>
                    <p className="text-slate-600 my-2">
                      Led by {name(g.leader)} · {g.members.map(name).join(", ")}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {invited(g) ? (
                        <>
                          <button
                            className="btn primary"
                            onClick={() => act("acceptInvite")}
                          >
                            Accept invitation
                          </button>
                          <button
                            className="btn"
                            onClick={() => act("decline")}
                          >
                            Decline
                          </button>
                        </>
                      ) : g.requests?.includes(user.id) ? (
                        <>
                          <span className="self-center text-pine font-semibold">
                            Request pending
                          </span>
                          <button
                            className="btn"
                            onClick={() => act("withdraw")}
                          >
                            Withdraw
                          </button>
                        </>
                      ) : (
                        <button className="btn" onClick={() => act("request")}>
                          Request to join
                        </button>
                      )}
                    </div>
                  </section>
                );
              })}
            <form
              className="grid gap-3 mt-5"
              onSubmit={(e) => {
                e.preventDefault();
                if (
                  !dispatch({
                    type: "start",
                    id: crypto.randomUUID(),
                    name: new FormData(e.target).get("name"),
                  })
                )
                  setError("Enter a unique group name.");
              }}
            >
              <label className="grid gap-2">
                New group name
                <input
                  required
                  maxLength={60}
                  name="name"
                  placeholder="e.g. Pixel Club"
                />
              </label>
              {error && <p role="alert">{error}</p>}
              <button className="btn primary">Create group</button>
            </form>
          </div>
        </Modal>
      )}
    </>
  );
}

function Team({ name }) {
  const { mine, groups, students, user, dispatch } = useApp();
  const [expanded, show] = useState(true);
  const [dialog, setDialog] = useState(null);
  const [error, setError] = useState("");
  const { leader, members, requests = [], invites = [], roles = {} } = mine;
  const admin = leader === user.id;
  const eligible = students.filter(
    (s) =>
      !groups.some((g) => g.members.includes(s.id)) &&
      !requests.includes(s.id) &&
      !invites.includes(s.id),
  );
  const act = (type, target, title) =>
    dispatch({ id: mine.id, type, target, name: title });
  const close = () => {
    setDialog(null);
    setError("");
  };
  const target = dialog?.target;
  return (
    <section className="bg-white border border-slate-200 rounded-xl px-3 sm:px-4 py-3">
      <div className="flex gap-3 items-center flex-wrap">
        <button
          aria-expanded={expanded}
          className="flex gap-3 items-center text-left mr-auto min-w-0"
          onClick={() => show(!expanded)}
        >
          <Users size={36} className="rounded-xl bg-teal-50 p-2 text-pine" />
          <span>
            <strong className="block text-base">{mine.name}</strong>
            <span className="text-slate-600">
              {members.length} {members.length === 1 ? "member" : "members"}
              {admin &&
                requests.length > 0 &&
                " · " + requests.length + " pending"}
            </span>
          </span>
          <ChevronDown size={18} className={expanded ? "rotate-180" : ""} />
        </button>
        {admin && (
          <button
            className="btn text-pine"
            onClick={() => setDialog({ type: "invite" })}
          >
            <UserPlus size={17} />
            Invite members
          </button>
        )}
      </div>
      {expanded && (
        <>
          {admin && requests.length > 0 && (
            <div className="mt-4 bg-teal-50 rounded-xl p-3">
              <h3 className="font-bold text-pine">Join requests</h3>
              {requests.map((id) => (
                <div
                  key={id}
                  className="mt-2 flex flex-wrap gap-2 items-center"
                >
                  <strong className="mr-auto">{name(id)}</strong>
                  <button
                    className="btn primary"
                    onClick={() => act("approve", id)}
                  >
                    Accept
                  </button>
                  <button className="btn" onClick={() => act("reject", id)}>
                    Decline
                  </button>
                </div>
              ))}
            </div>
          )}
          <ul className="mt-3 max-h-64 overflow-y-auto divide-y divide-slate-100 border-t border-slate-100">
            {members.map((id) => (
              <li
                key={id}
                className="flex flex-wrap items-center gap-2 sm:gap-3 py-2"
              >
                <span className="rounded-full size-7 shrink-0 grid place-items-center font-bold bg-mist text-pine">
                  {name(id)[0]}
                </span>
                <strong>
                  {name(id)}
                  {id === user.id && " (you)"}
                </strong>
                <span className="mr-auto inline-flex items-center gap-1 bg-mist text-pine rounded-md text-xs px-2 py-1">
                  {id === leader ? (
                    <>
                      <Crown size={15} />
                      Group leader
                    </>
                  ) : (
                    roles[id] || "Member"
                  )}
                </span>
                {admin && id !== leader && (
                  <>
                    <button
                      className="link"
                      onClick={() => setDialog({ type: "role", target: id })}
                    >
                      Edit role
                    </button>
                    <button
                      className="link text-red-700"
                      onClick={() => setDialog({ type: "remove", target: id })}
                    >
                      Remove
                    </button>
                  </>
                )}
              </li>
            ))}
          </ul>
          {admin &&
            invites.map((id) => (
              <div
                key={id}
                className="flex gap-3 flex-wrap items-center py-2 text-slate-600"
              >
                <span className="mr-auto">{name(id)} · Invitation pending</span>
                <button className="link" onClick={() => act("revoke", id)}>
                  Cancel invitation
                </button>
              </div>
            ))}
        </>
      )}
      {dialog?.type === "invite" && (
        <Modal title="Invite members" onClose={close}>
          <p className="text-slate-600">
            Only enrolled students without a group can be invited.
          </p>
          {eligible.map((s) => (
            <div key={s.id} className="flex flex-wrap items-center gap-3 mt-4">
              <strong className="mr-auto">{s.name}</strong>
              <button
                className="btn primary"
                onClick={() => act("invite", s.id)}
              >
                Invite
              </button>
            </div>
          ))}
          {!eligible.length && (
            <p className="mt-4">No more students available to invite.</p>
          )}
          {invites.length > 0 && (
            <p role="status" className="mt-4 text-pine">
              Invited · {invites.map(name).join(", ")}
            </p>
          )}
        </Modal>
      )}
      {dialog?.type === "role" && (
        <Modal title={"Edit role for " + name(target)} onClose={close}>
          <form
            className="grid gap-4"
            onSubmit={(e) => {
              e.preventDefault();
              if (act("role", target, new FormData(e.target).get("title")))
                close();
              else setError("Choose a role other than leader or admin.");
            }}
          >
            <label className="grid gap-2">
              Role name
              <input
                name="title"
                maxLength={40}
                defaultValue={roles[target]}
                placeholder="e.g. Designer"
              />
            </label>
            <p>
              Roles describe responsibilities only. Leave blank to restore
              Member.
            </p>
            {error && <p role="alert">{error}</p>}
            <button className="btn primary">Save role</button>
          </form>
        </Modal>
      )}
      {dialog?.type === "remove" && (
        <Modal title={"Remove " + name(target) + "?"} onClose={close}>
          <p>
            They stay enrolled but lose access to this group’s acknowledgements.
            They can request to join again.
          </p>
          <div className="flex justify-end gap-2 mt-5">
            <button className="btn" onClick={close}>
              Cancel
            </button>
            <button
              className="btn danger"
              onClick={() => {
                act("remove", target);
                close();
              }}
            >
              Remove member
            </button>
          </div>
        </Modal>
      )}
    </section>
  );
}

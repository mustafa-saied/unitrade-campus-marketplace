import React, { useState } from "react";
import { api } from "./api";
import Card from "./Card";
import Field from "./Field";

const editable = [["Full Name", "fullName", "text"], ["Department", "department", "text"], ["Phone", "phone", "tel"]];

export default function Profile({ student, setStudent, onLogout }) {
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ fullName: student.fullName, department: student.department, phone: student.phone });
  const [message, setMessage] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    setMessage("");
    try {
      const data = await api("/User/" + student._id, "PUT", form);
      setStudent(data.user);
      setEditing(false);
      setMessage("Profile updated successfully!");
    } catch (err) {
      setMessage(err.message);
    }
  };

  const rows = [["Full Name", student.fullName], ["University Email", student.email], ["Department", student.department], ["Phone", student.phone]];

  return (
    <Card title="Student Profile" message={message}>
      {editing ? (
        <form onSubmit={submit}>
          {editable.map(([label, name, type]) => (
            <Field key={name} {...{ label, name, type, form, setForm }} />
          ))}
          <div className="profile-actions">
            <button type="submit" className="btn-primary">Save Changes</button>
            <button type="button" className="btn-secondary" onClick={() => setEditing(false)}>Cancel</button>
          </div>
        </form>
      ) : (
        <div className="profile-details">
          {rows.map(([label, value]) => (
            <div key={label} className="detail-row"><strong>{label}:</strong><span>{value}</span></div>
          ))}
          <div className="profile-actions">
            <button className="btn-primary" onClick={() => setEditing(true)}>Edit Profile</button>
            <button className="btn-secondary" onClick={onLogout}>Logout</button>
          </div>
        </div>
      )}
    </Card>
  );
}

export default function EventTable({
  events = [],
  onRegister,
  onFeedback,
  onEdit,
  onDelete,
  onApproveReject,
  facultyList = [],
  onAssignFaculty,
  userRole,
}) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full bg-white rounded-lg border border-gray-200">
        <thead className="bg-gray-100 text-left text-gray-800">
          <tr>
            <th className="p-3">Name</th>
            <th className="p-3">Date</th>
            <th className="p-3">Type</th>
            <th className="p-3">Description</th>
            {userRole === "admin" && <th className="p-3">Status</th>}
            <th className="p-3">Actions</th>
          </tr>
        </thead>
        <tbody className="text-gray-900">
          {events.map((e) => (
            <tr key={e._id} className="border-t border-gray-200 hover:bg-gray-50">
              <td className="p-3">{e.name || e.title}</td>
              <td className="p-3">{e.date}</td>
              <td className="p-3">{e.type || '-'}</td>
              <td className="p-3">{e.description || e.location || '-'}</td>
              {userRole === "admin" && <td className="p-3 capitalize">{e.status || 'pending'}</td>}
              <td className="p-3 space-x-2">
                {onRegister && (
                  <button onClick={() => onRegister(e._id)} className="bg-blue-500 hover:bg-blue-600 px-3 py-1 rounded">Register</button>
                )}
                {onFeedback && (
                  <button onClick={() => onFeedback(e._id)} className="bg-green-500 hover:bg-green-600 px-3 py-1 rounded">Feedback</button>
                )}
                {onEdit && (
                  <button onClick={() => onEdit(e._id)} className="bg-yellow-500 hover:bg-yellow-600 px-3 py-1 rounded">Edit</button>
                )}
                {onDelete && (
                  <button onClick={() => onDelete(e._id)} className="bg-red-500 hover:bg-red-600 px-3 py-1 rounded">Delete</button>
                )}
                {userRole === "admin" && onApproveReject && (
                  <>
                    <button onClick={() => onApproveReject(e._id, 'approved')} className="bg-emerald-500 hover:bg-emerald-600 px-3 py-1 rounded">Approve</button>
                    <button onClick={() => onApproveReject(e._id, 'rejected')} className="bg-rose-500 hover:bg-rose-600 px-3 py-1 rounded">Reject</button>
                    {onAssignFaculty && (
                      <select
                        className="bg-white border border-gray-300 rounded px-2 py-1 text-gray-900"
                        defaultValue=""
                        onChange={(ev) => ev.target.value && onAssignFaculty(e._id, ev.target.value)}
                      >
                        <option value="">Assign Faculty</option>
                        {facultyList.map((f) => (
                          <option key={f._id} value={f._id}>{f.name} ({f.email})</option>
                        ))}
                      </select>
                    )}
                  </>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

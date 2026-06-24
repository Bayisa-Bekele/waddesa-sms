// src/pages/Committees.jsx
import { useState } from 'react'
import { getRolesByCategory } from '../data/roles'
import { useAuth } from '../context/AuthContext'
import CommitteeCard from '../components/dashboard/CommitteeCard'
import Card from '../components/ui/Card'
import Icon from '../components/ui/Icon'
import Badge from '../components/ui/Badge'

export default function Committees() {
  const { users } = useAuth()
  const grouped = getRolesByCategory()
  const [selected, setSelected] = useState(null)

  const memberCount = (roleId) => users.filter((u) => u.roleId === roleId).length

  return (
    <div className="space-y-8">
      <div>
        <h2 className="font-display text-2xl text-forest-900">Committees</h2>
        <p className="text-sm text-graphite mt-1">
          The full charter of school committees, departments, and clubs.
        </p>
      </div>

      {Object.entries(grouped).map(([category, roles]) => (
        <div key={category}>
          <h3 className="font-display text-base text-forest-700 mb-3">{category}</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {roles.map((role) => (
              <button key={role.id} onClick={() => setSelected(role)} className="text-left">
                <CommitteeCard role={role} memberCount={memberCount(role.id)} />
              </button>
            ))}
          </div>
        </div>
      ))}

      {selected && (
        <div
          className="fixed inset-0 bg-forest-900/40 z-50 flex items-center justify-center p-4"
          onClick={() => setSelected(null)}
        >
          <Card
            className="max-w-md w-full p-6 max-h-[85vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start gap-3 mb-4">
              <div className="w-11 h-11 rounded-md bg-forest-50 text-forest-600 flex items-center justify-center shrink-0">
                <Icon name={selected.icon} size={20} />
              </div>
              <div>
                <h3 className="font-display text-lg text-forest-900">{selected.name}</h3>
                <Badge tone="neutral" className="mt-1">{selected.category}</Badge>
              </div>
            </div>
            <p className="text-sm text-graphite mb-4">{selected.summary}</p>
            <p className="text-xs font-semibold uppercase tracking-wide text-graphite mb-2">
              Responsibilities
            </p>
            <ul className="space-y-2 mb-5">
              {selected.responsibilities.map((r, i) => (
                <li key={i} className="text-sm text-ink flex items-start gap-2">
                  <Icon name="check-circle" size={14} className="text-forest-500 mt-0.5 shrink-0" />
                  {r}
                </li>
              ))}
            </ul>
            <button
              onClick={() => setSelected(null)}
              className="text-sm font-medium text-forest-600 hover:text-forest-700"
            >
              Close
            </button>
          </Card>
        </div>
      )}
    </div>
  )
}

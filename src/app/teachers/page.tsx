'use client';

import React, { useState } from 'react';
import { useScheduleStore, type DayAvailability, type DayOfWeek } from '@/store/useScheduleStore';
import { addTeacher, updateTeacher, deleteTeacher } from '@/lib/firestore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Trash2, Plus, ChevronDown, ChevronUp } from 'lucide-react';

const ALL_DAYS: DayOfWeek[] = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

function AvailabilityEditor({
  availability,
  onChange,
}: {
  availability: DayAvailability[];
  onChange: (a: DayAvailability[]) => void;
}) {
  const toggleDay = (day: DayOfWeek) => {
    const existing = availability.find(a => a.day === day);
    if (existing) {
      onChange(availability.filter(a => a.day !== day));
    } else {
      onChange([...availability, { day, startTime: '13:30', endTime: '18:30' }]);
    }
  };

  const updateTime = (day: DayOfWeek, field: 'startTime' | 'endTime', value: string) => {
    onChange(availability.map(a => a.day === day ? { ...a, [field]: value } : a));
  };

  return (
    <div className="space-y-2">
      <Label className="text-sm font-medium">Weekly Availability</Label>
      <div className="space-y-1">
        {ALL_DAYS.map(day => {
          const avail = availability.find(a => a.day === day);
          return (
            <div key={day} className="flex items-center gap-3">
              <div className="flex items-center gap-2 w-28">
                <Checkbox
                  checked={!!avail}
                  onCheckedChange={() => toggleDay(day)}
                />
                <span className="text-sm">{day.slice(0, 3)}</span>
              </div>
              {avail && (
                <div className="flex items-center gap-2">
                  <Input
                    type="time"
                    className="w-32 h-8 text-sm"
                    value={avail.startTime}
                    onChange={e => updateTime(day, 'startTime', e.target.value)}
                  />
                  <span className="text-sm text-slate-400">to</span>
                  <Input
                    type="time"
                    className="w-32 h-8 text-sm"
                    value={avail.endTime}
                    onChange={e => updateTime(day, 'endTime', e.target.value)}
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function SubjectSelector({
  selectedIds,
  onChange,
}: {
  selectedIds: string[];
  onChange: (ids: string[]) => void;
}) {
  const { subjects } = useScheduleStore();

  const toggle = (id: string) => {
    onChange(
      selectedIds.includes(id)
        ? selectedIds.filter(x => x !== id)
        : [...selectedIds, id]
    );
  };

  const grouped = subjects.reduce<Record<string, typeof subjects>>((acc, s) => {
    (acc[s.title] ??= []).push(s);
    return acc;
  }, {});

  return (
    <div className="space-y-2">
      <Label className="text-sm font-medium">Can Teach</Label>
      {Object.keys(grouped).length === 0 ? (
        <p className="text-sm text-slate-400">No subjects created yet. Go to Subjects page first.</p>
      ) : (
        <div className="space-y-2 max-h-52 overflow-y-auto border rounded-md p-3">
          {Object.entries(grouped).map(([title, items]) => (
            <div key={title}>
              <div className="text-xs font-semibold text-slate-500 uppercase mb-1">{title}</div>
              <div className="flex flex-wrap gap-2 mb-2">
                {items.map(s => (
                  <label key={s.id} className="flex items-center gap-1.5 cursor-pointer">
                    <Checkbox
                      checked={selectedIds.includes(s.id)}
                      onCheckedChange={() => toggle(s.id)}
                    />
                    <span className="text-sm">{s.level}</span>
                  </label>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function TeachersPage() {
  const { teachers, subjects } = useScheduleStore();
  const [name, setName] = useState('');
  const [availability, setAvailability] = useState<DayAvailability[]>([]);
  const [subjectIds, setSubjectIds] = useState<string[]>([]);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const [editName, setEditName] = useState('');
  const [editAvailability, setEditAvailability] = useState<DayAvailability[]>([]);
  const [editSubjectIds, setEditSubjectIds] = useState<string[]>([]);

  const handleAdd = async () => {
    if (!name.trim()) return;
    await addTeacher({ name: name.trim(), availability, subjectIds });
    setName('');
    setAvailability([]);
    setSubjectIds([]);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this teacher?')) return;
    await deleteTeacher(id);
  };

  const startEdit = (t: typeof teachers[0]) => {
    setExpandedId(t.id);
    setEditName(t.name);
    setEditAvailability(t.availability || []);
    setEditSubjectIds(t.subjectIds || []);
  };

  const saveEdit = async (id: string) => {
    await updateTeacher(id, {
      name: editName.trim(),
      availability: editAvailability,
      subjectIds: editSubjectIds,
    });
    setExpandedId(null);
  };

  const getSubjectLabel = (id: string) => {
    const s = subjects.find(x => x.id === id);
    return s ? `${s.title} ${s.level}` : id;
  };

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Teachers</h1>
        <p className="text-slate-500 text-sm mt-1">
          Add teachers, set their weekly availability, and which subjects they can teach.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Add New Teacher</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-1.5">
            <Label>Name</Label>
            <Input
              placeholder="e.g. Teacher A"
              value={name}
              onChange={e => setName(e.target.value)}
            />
          </div>
          <AvailabilityEditor availability={availability} onChange={setAvailability} />
          <SubjectSelector selectedIds={subjectIds} onChange={setSubjectIds} />
          <Button onClick={handleAdd}>
            <Plus size={16} className="mr-1" /> Add Teacher
          </Button>
        </CardContent>
      </Card>

      {teachers.length === 0 && (
        <div className="text-center py-16 text-slate-400">
          No teachers yet. Add your first one above.
        </div>
      )}

      {teachers.map(t => (
        <Card key={t.id}>
          <CardHeader
            className="flex flex-row items-center justify-between cursor-pointer"
            onClick={() => expandedId === t.id ? setExpandedId(null) : startEdit(t)}
          >
            <div className="flex items-center gap-3">
              <CardTitle className="text-base">{t.name}</CardTitle>
              <div className="flex flex-wrap gap-1">
                {(t.availability || []).map(a => (
                  <Badge key={a.day} variant="outline" className="text-[10px]">
                    {a.day.slice(0, 3)} {a.startTime}-{a.endTime}
                  </Badge>
                ))}
              </div>
            </div>
            <div className="flex items-center gap-2">
              {expandedId === t.id ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
            </div>
          </CardHeader>

          {expandedId === t.id && (
            <CardContent className="space-y-4 border-t pt-4">
              <div className="space-y-1.5">
                <Label>Name</Label>
                <Input value={editName} onChange={e => setEditName(e.target.value)} />
              </div>
              <AvailabilityEditor availability={editAvailability} onChange={setEditAvailability} />
              <SubjectSelector selectedIds={editSubjectIds} onChange={setEditSubjectIds} />

              <div className="flex flex-wrap gap-1 mt-2">
                <span className="text-xs text-slate-500 mr-1">Teaches:</span>
                {(editSubjectIds || []).map(sid => (
                  <Badge key={sid} variant="secondary" className="text-[10px]">{getSubjectLabel(sid)}</Badge>
                ))}
              </div>

              <div className="flex gap-2">
                <Button onClick={() => saveEdit(t.id)}>Save</Button>
                <Button variant="outline" onClick={() => setExpandedId(null)}>Cancel</Button>
                <Button variant="ghost" className="text-red-500 hover:text-red-700 ml-auto" onClick={() => handleDelete(t.id)}>
                  <Trash2 size={14} className="mr-1" /> Delete
                </Button>
              </div>
            </CardContent>
          )}

          {expandedId !== t.id && (t.subjectIds || []).length > 0 && (
            <CardContent className="pt-0 pb-3">
              <div className="flex flex-wrap gap-1">
                <span className="text-xs text-slate-500 mr-1">Teaches:</span>
                {t.subjectIds.map(sid => (
                  <Badge key={sid} variant="secondary" className="text-[10px]">{getSubjectLabel(sid)}</Badge>
                ))}
              </div>
            </CardContent>
          )}
        </Card>
      ))}
    </div>
  );
}

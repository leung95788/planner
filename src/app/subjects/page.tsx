'use client';

import React, { useState } from 'react';
import { useScheduleStore } from '@/store/useScheduleStore';
import { addSubject, updateSubject, deleteSubject } from '@/lib/firestore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Trash2, Plus, Pencil, Check, X } from 'lucide-react';

export default function SubjectsPage() {
  const { subjects } = useScheduleStore();
  const [title, setTitle] = useState('');
  const [level, setLevel] = useState('');
  const [studentCount, setStudentCount] = useState(4);
  const [editId, setEditId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editLevel, setEditLevel] = useState('');
  const [editStudentCount, setEditStudentCount] = useState(4);

  const grouped = subjects.reduce<Record<string, typeof subjects>>((acc, s) => {
    (acc[s.title] ??= []).push(s);
    return acc;
  }, {});

  const handleAdd = async () => {
    if (!title.trim() || !level.trim()) return;
    await addSubject({ title: title.trim(), level: level.trim(), studentCount });
    setLevel('');
  };

  const handleAddLevel = async (existingTitle: string) => {
    const newLevel = prompt(`Add a new level for "${existingTitle}":`);
    if (!newLevel?.trim()) return;
    await addSubject({ title: existingTitle, level: newLevel.trim(), studentCount: 4 });
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this subject? Classes using it will be orphaned.')) return;
    await deleteSubject(id);
  };

  const startEdit = (s: typeof subjects[0]) => {
    setEditId(s.id);
    setEditTitle(s.title);
    setEditLevel(s.level);
    setEditStudentCount(s.studentCount);
  };

  const saveEdit = async () => {
    if (!editId) return;
    await updateSubject(editId, { title: editTitle.trim(), level: editLevel.trim(), studentCount: editStudentCount });
    setEditId(null);
  };

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Subjects</h1>
        <p className="text-slate-500 text-sm mt-1">
          Create subjects with different levels. Each subject + level combo becomes a schedulable class type.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Add New Subject</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-end gap-3">
            <div className="space-y-1.5 flex-1">
              <Label>Subject Title</Label>
              <Input
                placeholder="e.g. Phonics"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>
            <div className="space-y-1.5 flex-1">
              <Label>Level</Label>
              <Input
                placeholder="e.g. Beginner"
                value={level}
                onChange={(e) => setLevel(e.target.value)}
              />
            </div>
            <div className="space-y-1.5 w-32">
              <Label>Max Students</Label>
              <Input
                type="number"
                min={1}
                max={10}
                value={studentCount}
                onChange={(e) => setStudentCount(parseInt(e.target.value) || 4)}
              />
            </div>
            <Button onClick={handleAdd} className="shrink-0">
              <Plus size={16} className="mr-1" /> Add
            </Button>
          </div>
        </CardContent>
      </Card>

      {Object.keys(grouped).length === 0 && (
        <div className="text-center py-16 text-slate-400">
          No subjects yet. Add your first one above.
        </div>
      )}

      {Object.entries(grouped).map(([groupTitle, items]) => (
        <Card key={groupTitle}>
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <CardTitle className="text-base">{groupTitle}</CardTitle>
            <Button variant="ghost" size="sm" onClick={() => handleAddLevel(groupTitle)}>
              <Plus size={14} className="mr-1" /> Add Level
            </Button>
          </CardHeader>
          <CardContent>
            <div className="divide-y">
              {items.map(s => (
                <div key={s.id} className="flex items-center justify-between py-3 first:pt-0 last:pb-0">
                  {editId === s.id ? (
                    <div className="flex items-center gap-2 flex-1">
                      <Input
                        className="w-40"
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                      />
                      <Input
                        className="w-40"
                        value={editLevel}
                        onChange={(e) => setEditLevel(e.target.value)}
                      />
                      <Input
                        className="w-24"
                        type="number"
                        min={1}
                        max={10}
                        value={editStudentCount}
                        onChange={(e) => setEditStudentCount(parseInt(e.target.value) || 4)}
                      />
                      <Button size="sm" variant="ghost" onClick={saveEdit}>
                        <Check size={14} />
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => setEditId(null)}>
                        <X size={14} />
                      </Button>
                    </div>
                  ) : (
                    <>
                      <div className="flex items-center gap-3">
                        <Badge variant="secondary">{s.level}</Badge>
                        <span className="text-sm text-slate-500">Max {s.studentCount} students</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Button size="sm" variant="ghost" onClick={() => startEdit(s)}>
                          <Pencil size={14} />
                        </Button>
                        <Button size="sm" variant="ghost" className="text-red-500 hover:text-red-700" onClick={() => handleDelete(s.id)}>
                          <Trash2 size={14} />
                        </Button>
                      </div>
                    </>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

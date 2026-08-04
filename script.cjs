const fs = require('fs');

let content = fs.readFileSync('src/App.tsx', 'utf8');

// Replace App declaration
content = content.replace(/export default function App\(\) \{/g, 'export default function TeamNotesView({ onViewChange }: { onViewChange: (view: string) => void }) {');

// Remove types and unused state
content = content.replace(/type View = 'notes' \| 'rekapan' \| 'team_notes';/g, '');
content = content.replace(/const \[view, setView\] = useState<View>\('notes'\);/g, '');
content = content.replace(/const \[shareNoteId, setShareNoteId\] = useState<string \| null>\(null\);/g, '');

// Remove rekapan/share view rendering
content = content.replace(/if \(view === 'rekapan'\) \{[\s\S]*?return <RekapanView onBack=\{\(\) => setView\('notes'\)\} \/>;\s*\}/g, '');
content = content.replace(/if \(shareNoteId\) \{[\s\S]*?<ShareView noteId=\{shareNoteId\} onBack=\{\(\) => setShareNoteId\(null\)\} \/>\s*\);\s*\}/g, '');

// Rename Note -> TeamNote
content = content.replace(/fetchNotes\(\)/g, 'fetchTeamNotes()');
content = content.replace(/fetchNotes,/g, 'fetchTeamNotes,');
content = content.replace(/createNote\(/g, 'createTeamNote(');
content = content.replace(/createNote,/g, 'createTeamNote,');
content = content.replace(/updateNote\(/g, 'updateTeamNote(');
content = content.replace(/updateNote,/g, 'updateTeamNote,');
content = content.replace(/deleteNote\(/g, 'deleteTeamNote(');
content = content.replace(/deleteNote,/g, 'deleteTeamNote,');
content = content.replace(/fetchNoteById/g, 'fetchTeamNoteById');

content = content.replace(/setNotes/g, 'setTeamNotes');
content = content.replace(/notes/g, 'teamNotes');
content = content.replace(/Note/g, 'TeamNote');
content = content.replace(/TeamTeamNote/g, 'TeamNote'); // fix double replacement
content = content.replace(/teamTeamNotes/g, 'teamNotes'); // fix double replacement
content = content.replace(/team_teamNotes/g, 'team_notes');

// Clean up the view logic I added previously
content = content.replace(/view === 'team_notes' \? await fetchTeamNotes\(\) : await fetchTeamNotes\(\)/g, 'await fetchTeamNotes()');
content = content.replace(/view === 'team_notes'\s*\?\s*await updateTeamNote\(editing\.id, input as any\)\s*:\s*await updateTeamNote\(editing\.id, input\)/g, 'await updateTeamNote(editing.id, input)');
content = content.replace(/view === 'team_notes'\s*\?\s*await createTeamNote\(input as any\)\s*:\s*await createTeamNote\(input\)/g, 'await createTeamNote(input)');
content = content.replace(/if \(view === 'team_notes'\) \{\s*await deleteTeamNote\(id\);\s*\} else \{\s*await deleteTeamNote\(id\);\s*\}/g, 'await deleteTeamNote(id);');
content = content.replace(/if \(view === 'team_notes'\) \{\s*await updateTeamNote\(teamNote.id, \{ items: updatedItems as any \}\);\s*\} else \{\s*await updateTeamNote\(teamNote.id, \{ items: updatedItems \}\);\s*\}/g, 'await updateTeamNote(teamNote.id, { items: updatedItems });');
content = content.replace(/const updated = view === 'team_notes'\s*\?\s*await updateTeamNote\(teamNote.id, \{ status \}\)\s*:\s*await updateTeamNote\(teamNote.id, \{ status \}\);/g, 'const updated = await updateTeamNote(teamNote.id, { status });');
content = content.replace(/<Header onNew=\{openNew\} view=\{view\} onViewChange=\{setView\} \/>/g, '<Header onNew={openNew} view="team_notes" onViewChange={onViewChange} />');

// Remove ShareView component as it's not needed in TeamNotesView (or we can just leave it since it's unused, but it has fetchTeamNoteById logic now)
// Let's just write it
fs.writeFileSync('src/components/TeamNotesView.tsx', content, 'utf8');

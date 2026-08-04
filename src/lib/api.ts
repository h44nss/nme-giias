import { supabase } from './supabase';
import type { FeatureLog, FeatureLogInput, Note, NoteInput, TeamNote, TeamNoteInput } from './types';

export async function fetchNotes() {
  const { data, error } = await supabase
    .from('notes')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data as Note[];
}

export async function createNote(input: NoteInput) {
  const { data, error } = await supabase
    .from('notes')
    .insert(input)
    .select()
    .single();
  if (error) throw error;
  return data as Note;
}

export async function updateNote(id: string, input: Partial<NoteInput>) {
  const { data, error } = await supabase
    .from('notes')
    .update(input)
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  return data as Note;
}

export async function deleteNote(id: string) {
  const { error } = await supabase.from('notes').delete().eq('id', id);
  if (error) throw error;
}

export async function fetchNoteById(id: string) {
  const { data, error } = await supabase
    .from('notes')
    .select('*')
    .eq('id', id)
    .maybeSingle();
  if (error) throw error;
  return data as Note | null;
}

// ─── Feature Logs (Rekapan) ──────────────────────────────────────

export async function fetchFeatureLogs(): Promise<FeatureLog[]> {
  const { data, error } = await supabase
    .from('feature_logs')
    .select('*')
    .order('no', { ascending: true });
  if (error) throw error;
  return (data ?? []) as FeatureLog[];
}

export async function createFeatureLog(input: FeatureLogInput): Promise<FeatureLog> {
  const { data, error } = await supabase
    .from('feature_logs')
    .insert(input)
    .select()
    .single();
  if (error) throw error;
  return data as FeatureLog;
}

export async function updateFeatureLog(id: string, input: Partial<FeatureLogInput>): Promise<FeatureLog> {
  const { data, error } = await supabase
    .from('feature_logs')
    .update(input)
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  return data as FeatureLog;
}

export async function deleteFeatureLog(id: string): Promise<void> {
  const { error } = await supabase.from('feature_logs').delete().eq('id', id);
  if (error) throw error;
}

export async function uploadScreenshot(file: File): Promise<string> {
  const ext = file.name.split('.').pop() ?? 'png';
  const fileName = `${crypto.randomUUID()}.${ext}`;
  const { error } = await supabase.storage
    .from('feature-screenshots')
    .upload(fileName, file);
  if (error) throw error;
  const { data } = supabase.storage.from('feature-screenshots').getPublicUrl(fileName);
  return data.publicUrl;
}

export async function removeScreenshot(url: string): Promise<void> {
  try {
    const urlObj = new URL(url);
    const parts = urlObj.pathname.split('/');
    const fileName = parts[parts.length - 1];
    if (!fileName) return;
    await supabase.storage.from('feature-screenshots').remove([fileName]);
  } catch {
    // not a valid URL — ignore
  }
}

// ─── Team Notes ──────────────────────────────────────────────────

export async function fetchTeamNotes(): Promise<TeamNote[]> {
  const { data, error } = await supabase
    .from('team_notes')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data ?? []) as TeamNote[];
}

export async function createTeamNote(input: TeamNoteInput): Promise<TeamNote> {
  const { data, error } = await supabase
    .from('team_notes')
    .insert(input)
    .select()
    .single();
  if (error) throw error;
  return data as TeamNote;
}

export async function updateTeamNote(id: string, input: Partial<TeamNoteInput>): Promise<TeamNote> {
  const { data, error } = await supabase
    .from('team_notes')
    .update(input)
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  return data as TeamNote;
}

export async function deleteTeamNote(id: string): Promise<void> {
  const { error } = await supabase.from('team_notes').delete().eq('id', id);
  if (error) throw error;
}

export async function fetchTeamNoteById(id: string): Promise<TeamNote | null> {
  const { data, error } = await supabase
    .from('team_notes')
    .select('*')
    .eq('id', id)
    .maybeSingle();
  if (error) throw error;
  return data as TeamNote | null;
}


'use client';

import { FormEvent, useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { ArrowLeft, Save, ImagePlus, Trash2 } from 'lucide-react';

type Props = { mode: 'new' | 'edit' };

type GalleryImage = {
  url: string;
  path?: string;
};

const blank = {
  bride_name: '',
  groom_name: '',
  couple_names: '',
  slug: '',
  event_date: '',
  event_time: '',
  venue: '',
  city: '',
  family_message: 'With the blessings of our families, we invite you to celebrate our wedding.',
  story: 'Two hearts, one beautiful journey.',
  cover_image: '',
  music_url: '',
  maps_url: '',
  status: 'draft',
  functions_text: 'Wedding Ceremony',
};

export default function InvitationForm({ mode }: Props) {
  const [form, setForm] = useState(blank);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [galleryImages, setGalleryImages] = useState<GalleryImage[]>([]);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);

  const router = useRouter();
  const params = useParams();
  const id = String(params?.id || '');

  useEffect(() => {
    if (mode !== 'edit' || !supabase) return;

    supabase.from('invitations').select('*').eq('id', id).single()
      .then(({ data, error }) => {
        if (error) {
          setError(error.message);
          return;
        }

        if (data) {
          setForm({
            ...blank,
            ...data,
            functions_text: (data.functions || [])
              .map((x: any) =>
                `${x.name}|${x.date || ''}|${x.time || ''}|${x.venue || ''}`
              )
              .join('\n'),
          });

          const images = Array.isArray(data.gallery_images)
            ? data.gallery_images.map((item: any) =>
                typeof item === 'string'
                  ? { url: item }
                  : { url: item.url, path: item.path }
              ).filter((item: GalleryImage) => item.url)
            : [];

          setGalleryImages(images);
        }
      });
  }, [mode, id]);

  function set<K extends keyof typeof blank>(key: K, value: string) {
    setForm(v => ({
      ...v,
      [key]: value,
      ...(key === 'bride_name' || key === 'groom_name'
        ? {
            couple_names: `${
              key === 'bride_name' ? value : v.bride_name
            } & ${
              key === 'groom_name' ? value : v.groom_name
            }`,
          }
        : {}),
      ...(key === 'couple_names' ? { slug: slugify(value) } : {}),
    }));
  }

  function choosePhotos(files: FileList | null) {
    if (!files) return;

    const validFiles: File[] = [];

    for (const file of Array.from(files)) {
      if (!file.type.startsWith('image/')) {
        setError(`${file.name} is not an image.`);
        continue;
      }

      if (file.size > 15 * 1024 * 1024) {
        setError(`${file.name} is larger than 15 MB.`);
        continue;
      }

      validFiles.push(file);
    }

    setSelectedFiles(current => [...current, ...validFiles]);
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError('');

    if (!supabase) {
      setError('Supabase is not configured.');
      return;
    }

    setBusy(true);

    try {
      const { data: authData, error: authError } =
        await supabase.auth.getUser();

      if (authError || !authData.user) {
        throw new Error('Please log in again before uploading photos.');
      }

      const userId = authData.user.id;
      const uploadedImages: GalleryImage[] = [];

      for (const file of selectedFiles) {
        const extension = file.name.split('.').pop()?.toLowerCase() || 'jpg';
        const path = `${userId}/${crypto.randomUUID()}.${extension}`;

        const { error: uploadError } = await supabase.storage
          .from('invitation-gallery')
          .upload(path, file, {
            cacheControl: '3600',
            upsert: false,
          });

        if (uploadError) {
          throw new Error(`Photo upload failed: ${uploadError.message}`);
        }

        const { data: publicData } = supabase.storage
          .from('invitation-gallery')
          .getPublicUrl(path);

        uploadedImages.push({
          url: publicData.publicUrl,
          path,
        });
      }

      const finalGallery = [...galleryImages, ...uploadedImages];

      const functions = form.functions_text
        .split('\n')
        .filter(Boolean)
        .map(line => {
          const [name, date, time, venue] = line.split('|');
          return { name, date, time, venue };
        });

      const payload = {
        bride_name: form.bride_name,
        groom_name: form.groom_name,
        couple_names:
          form.couple_names || `${form.bride_name} & ${form.groom_name}`,
        slug: slugify(form.slug || form.couple_names),
        event_date: form.event_date || null,
        event_time: form.event_time || null,
        venue: form.venue || null,
        city: form.city || null,
        family_message: form.family_message,
        story: form.story,
        cover_image: form.cover_image || null,
        music_url: form.music_url || null,
        maps_url: form.maps_url || null,
        status: form.status,
        functions,
        gallery_images: finalGallery,
      };

      const result = mode === 'new'
        ? await supabase.from('invitations').insert(payload).select().single()
        : await supabase.from('invitations').update(payload)
            .eq('id', id).select().single();

      if (result.error) {
        throw new Error(result.error.message);
      }

      const removedPaths = galleryImages
        .filter(oldImage =>
          oldImage.path &&
          !finalGallery.some(image => image.path === oldImage.path)
        )
        .map(image => image.path as string);

      if (removedPaths.length) {
        await supabase.storage
          .from('invitation-gallery')
          .remove(removedPaths);
      }

      setSelectedFiles([]);
      router.push('/dashboard');
    } catch (err: any) {
      setError(err.message || 'Something went wrong.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="dashboard">
      <header className="dash-top">
        <Link href="/dashboard" className="brand-mark">
          <span>✦</span> WEST INVITE STUDIO
        </Link>
        <Link href="/dashboard" className="small-action">
          <ArrowLeft size={15} /> Back to dashboard
        </Link>
      </header>

      <div className="form-shell">
        <div className="eyebrow">INVITATION BUILDER</div>
        <h1>{mode === 'new' ? 'Create a new invitation' : 'Edit invitation'}</h1>
        <p>Fill in the couple's details. You can update everything later.</p>

        <form className="builder-form" onSubmit={submit}>
          <section className="form-section">
            <h2>01 · Couple details</h2>
            <div className="form-grid">
              <Field label="Bride's name" value={form.bride_name} onChange={v => set('bride_name', v)} required />
              <Field label="Groom's name" value={form.groom_name} onChange={v => set('groom_name', v)} required />
              <Field label="Invitation title / couple names" value={form.couple_names} onChange={v => set('couple_names', v)} wide />
              <Field label="Unique link slug" value={form.slug} onChange={v => set('slug', v)} hint="Example: ananya-weds-rahul" wide />
            </div>
          </section>

          <section className="form-section">
            <h2>02 · Wedding details</h2>
            <div className="form-grid">
              <Field label="Wedding date" type="date" value={form.event_date} onChange={v => set('event_date', v)} />
              <Field label="Ceremony time" type="time" value={form.event_time} onChange={v => set('event_time', v)} />
              <Field label="Venue" value={form.venue} onChange={v => set('venue', v)} />
              <Field label="City" value={form.city} onChange={v => set('city', v)} />
              <Field label="Google Maps link" value={form.maps_url} onChange={v => set('maps_url', v)} wide />
            </div>
          </section>

          <section className="form-section">
            <h2>03 · Invitation story</h2>
            <div className="form-grid">
              <Field label="Family invitation message" value={form.family_message} onChange={v => set('family_message', v)} wide area />
              <Field label="Couple story / tagline" value={form.story} onChange={v => set('story', v)} wide area />
              <Field label="Cover photo URL" value={form.cover_image} onChange={v => set('cover_image', v)} hint="Paste a public image URL." wide />
              <Field label="Background music URL (optional)" value={form.music_url} onChange={v => set('music_url', v)} wide />
            </div>
          </section>

          <section className="form-section">
            <h2>04 · Wedding gallery</h2>
            <p className="helper">
              Upload multiple couple photos. Maximum 15 MB per photo.
            </p>

            <label className="field-label">Choose wedding photos</label>
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={e => {
                choosePhotos(e.target.files);
                e.target.value = '';
              }}
            />

            {selectedFiles.length > 0 && (
              <div style={{ marginTop: 15 }}>
                <p className="helper">New photos selected:</p>
                {selectedFiles.map((file, index) => (
                  <div key={`${file.name}-${index}`} style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: 8,
                    borderBottom: '1px solid #ddd',
                  }}>
                    <span>{file.name}</span>
                    <button
                      type="button"
                      onClick={() => setSelectedFiles(files =>
                        files.filter((_, i) => i !== index)
                      )}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {galleryImages.length > 0 && (
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))',
                gap: 12,
                marginTop: 20,
              }}>
                {galleryImages.map((photo, index) => (
                  <div key={`${photo.url}-${index}`}>
                    <img
                      src={photo.url}
                      alt={`Gallery photo ${index + 1}`}
                      style={{
                        width: '100%',
                        height: 130,
                        objectFit: 'cover',
                        borderRadius: 8,
                      }}
                    />
                    <button
                      type="button"
                      className="small-action"
                      onClick={() => setGalleryImages(images =>
                        images.filter((_, i) => i !== index)
                      )}
                    >
                      <Trash2 size={14} /> Remove
                    </button>
                  </div>
                ))}
              </div>
            )}

            <p className="helper">
              {galleryImages.length} saved photos · {selectedFiles.length} new photos selected
            </p>
          </section>

          <section className="form-section">
            <h2>05 · Wedding functions</h2>
            <p className="helper">One event per line: Function name | Date | Time | Venue</p>
            <textarea
              rows={5}
              value={form.functions_text}
              onChange={e => set('functions_text', e.target.value)}
              placeholder={'Mehendi | 2027-02-10 | 5:00 PM | Home\nHaldi | 2027-02-11 | 10:00 AM | Garden\nWedding | 2027-02-12 | 7:00 PM | Wedding venue'}
            />
          </section>

          <section className="form-section">
            <h2>06 · Publishing</h2>
            <label className="field-label">Invitation status</label>
            <select value={form.status} onChange={e => set('status', e.target.value)}>
              <option value="draft">Save as draft</option>
              <option value="published">Publish invitation</option>
            </select>
            <p className="helper">
              Published invitations are accessible to anyone with the unique link.
            </p>
          </section>

          {error && <div className="error">{error}</div>}

          <div className="form-actions">
            <Link href="/dashboard" className="button ghost">Cancel</Link>
            <button className="button primary" disabled={busy}>
              <Save size={16} />
              {busy ? 'Saving and uploading…' : mode === 'new' ? 'Save invitation' : 'Update invitation'}
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}

function Field({
  label,
  value,
  onChange,
  type = 'text',
  wide = false,
  hint,
  required = false,
  area = false,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  wide?: boolean;
  hint?: string;
  required?: boolean;
  area?: boolean;
}) {
  return (
    <div className={`field ${wide ? 'wide' : ''}`}>
      <label className="field-label">{label}</label>
      {area ? (
        <textarea
          rows={3}
          value={value ?? ''}
          onChange={e => onChange(e.target.value)}
          required={required}
        />
      ) : (
        <input
          type={type}
          value={value ?? ''}
          onChange={e => onChange(e.target.value)}
          required={required}
        />
      )}
      {hint && <small>{hint}</small>}
    </div>
  );
}

function slugify(s: string) {
  return s.toLowerCase().trim().normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

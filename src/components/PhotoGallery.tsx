import { useState, useEffect, useRef } from 'react';
import { ImageIcon, Plus, X } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

interface GalleryPhoto {
  id: string;
  url: string;
  created_at: string;
}

export default function PhotoGallery({ userId, isOwner }: { userId: string; isOwner: boolean }) {
  const [photos, setPhotos] = useState<GalleryPhoto[]>([]);
  const [uploading, setUploading] = useState(false);
  const [viewPhoto, setViewPhoto] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const fetchPhotos = async () => {
    const { data } = await supabase
      .from('gallery_photos')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(6);
    
    if (data) {
      const photosWithUrls = data.map((p: any) => ({
        id: p.id,
        created_at: p.created_at,
        url: supabase.storage.from('gallery').getPublicUrl(p.file_path).data.publicUrl,
      }));
      setPhotos(photosWithUrls);
    }
  };

  useEffect(() => {
    fetchPhotos();
  }, [userId]);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast.error('Apenas imagens são permitidas');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Máximo 5MB');
      return;
    }

    setUploading(true);
    const ext = file.name.split('.').pop();
    const filePath = `${userId}/${Date.now()}.${ext}`;

    const { error: uploadError } = await supabase.storage
      .from('gallery')
      .upload(filePath, file);

    if (uploadError) {
      toast.error('Erro no upload: ' + uploadError.message);
      setUploading(false);
      return;
    }

    const { error: dbError } = await supabase
      .from('gallery_photos')
      .insert({ user_id: userId, file_path: filePath });

    if (dbError) {
      toast.error('Erro ao salvar foto');
    } else {
      toast.success('Foto adicionada!');
      await fetchPhotos();
    }
    setUploading(false);
    if (fileRef.current) fileRef.current.value = '';
  };

  const handleDelete = async (photo: GalleryPhoto) => {
    // Find the file_path from the photos table
    const { data } = await supabase
      .from('gallery_photos')
      .select('file_path')
      .eq('id', photo.id)
      .single();

    if (data) {
      await supabase.storage.from('gallery').remove([data.file_path]);
      await supabase.from('gallery_photos').delete().eq('id', photo.id);
      setPhotos((prev) => prev.filter((p) => p.id !== photo.id));
      setViewPhoto(null);
      toast.success('Foto removida');
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-display font-bold flex items-center gap-1.5">
          <ImageIcon size={16} className="text-accent" />
          Galeria
        </h3>
        {isOwner && (
          <label className="cursor-pointer">
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleUpload}
              disabled={uploading}
            />
            <div className="flex items-center gap-1 text-xs text-primary font-semibold hover:underline">
              <Plus size={14} />
              {uploading ? 'Enviando...' : 'Adicionar'}
            </div>
          </label>
        )}
      </div>

      {photos.length === 0 ? (
        <p className="text-xs text-muted-foreground">Nenhuma foto na galeria.</p>
      ) : (
        <div className="grid grid-cols-3 gap-2">
          {photos.map((photo) => (
            <div
              key={photo.id}
              className="aspect-square rounded-xl overflow-hidden cursor-pointer hover:opacity-80 transition-opacity relative group"
              onClick={() => setViewPhoto(photo.id)}
            >
              <img
                src={photo.url}
                alt="Gallery"
                className="w-full h-full object-cover"
                loading="lazy"
              />
              {isOwner && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDelete(photo);
                  }}
                  className="absolute top-1 right-1 w-5 h-5 bg-destructive/80 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <X size={12} className="text-destructive-foreground" />
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {photos.length > 0 && (
        <button className="text-xs text-primary font-semibold mt-3 hover:underline w-full text-center">
          VER GALERIA COMPLETA
        </button>
      )}
    </div>
  );
}

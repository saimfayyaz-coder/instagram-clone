import { useCallback, useMemo, useState } from 'react';
import { Post } from './types';

// Saves have no API yet, so they live only on this screen
export const useLocalSaveToggles = (posts: Post[]) => {
  const [savedById, setSavedById] = useState<Record<string, boolean>>({});

  const postsWithSaves = useMemo(
    () =>
      posts.map(post =>
        post.id in savedById ? { ...post, isSaved: savedById[post.id] } : post,
      ),
    [posts, savedById],
  );

  const toggleSave = useCallback(
    (postId: string) => {
      setSavedById(current => {
        const isSaved =
          current[postId] ?? posts.find(post => post.id === postId)?.isSaved ?? false;
        return { ...current, [postId]: !isSaved };
      });
    },
    [posts],
  );

  return { posts: postsWithSaves, toggleSave };
};

import React, { useCallback } from 'react';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useTranslation } from 'react-i18next';
import { Header, Screen } from '@/shared/ui';
import { Post } from '@/entities/post';
import { CommentAuthor } from '@/entities/comment';
import { PostDetailWidget } from '@/widgets/post-detail';
import { CommentsSheet, useCommentsSheet } from '@/widgets/comments-sheet';
import { MAIN_ROUTES } from '@/shared/constants';
import { TRANSLATION_KEYS } from '@/shared/lib/i18n/translationKeys';
import { MainStackParamList } from '@/shared/types';

type PostDetailRouteProp = RouteProp<MainStackParamList, typeof MAIN_ROUTES.POST_DETAIL>;

export const PostDetailPage: React.FC = () => {
  const { t } = useTranslation();
  const navigation = useNavigation<NativeStackNavigationProp<MainStackParamList>>();
  const { params } = useRoute<PostDetailRouteProp>();
  const { openComments, commentsSheetProps } = useCommentsSheet();

  const handleGoBack = useCallback(() => navigation.goBack(), [navigation]);

  const openProfile = useCallback(
    (user: { id: string; username: string }) => {
      navigation.navigate(MAIN_ROUTES.USER_PROFILE, { userId: user.id, username: user.username });
    },
    [navigation],
  );

  const handlePressAuthor = useCallback((post: Post) => openProfile(post.author), [openProfile]);

  const handlePressCommentAuthor = useCallback(
    (author: CommentAuthor) => openProfile(author),
    [openProfile],
  );

  return (
    <Screen header={<Header title={t(TRANSLATION_KEYS.POST_DETAIL_TITLE)} onBack={handleGoBack} />}>
      <PostDetailWidget
        postId={params.postId}
        autoOpenComments={params.openComments}
        onPressAuthor={handlePressAuthor}
        onPressComment={openComments}
      />
      <CommentsSheet {...commentsSheetProps} onPressAuthor={handlePressCommentAuthor} />
    </Screen>
  );
};

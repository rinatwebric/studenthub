import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  addDoc,
  arrayRemove,
  arrayUnion,
  collection,
  doc,
  getDocs,
  increment,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  startAfter,
  Timestamp,
  updateDoc,
  normalizeCategory,
  type QueryDocumentSnapshot
} from '../shared/demo/store';
import { db } from '../shared/firebase';
import { useAuth } from '../shared/auth';
import { Avatar } from '../shared/components/Avatar';
import { PageHeader } from '../shared/components/PageHeader';
import { useI18n } from '../shared/i18n';

type Post = {
  id: string;
  authorId: string;
  authorName: string;
  authorGroup: string;
  text: string;
  tags: string[];
  category: string;
  createdAt?: Date;
  likesCount: number;
  commentsCount: number;
  bookmarksCount: number;
  likedBy: string[];
  bookmarkedBy: string[];
};

type Comment = {
  id: string;
  authorName: string;
  authorId?: string;
  text: string;
  createdAt?: Date;
};

const categories = [
  { id: 'all', key: 'categories.all' },
  { id: 'announcements', key: 'categories.announcements' },
  { id: 'events', key: 'categories.events' },
  { id: 'study', key: 'categories.study' },
  { id: 'jobs', key: 'categories.jobs' }
] as const;
const POSTS_PAGE_SIZE = 20;
const COMMENTS_LIMIT = 30;

const mapPostDoc = (docSnap: QueryDocumentSnapshot) => {
  const data = docSnap.data() as Omit<Post, 'id'>;
  return {
    id: docSnap.id,
    ...data,
    createdAt: data.createdAt instanceof Timestamp ? data.createdAt.toDate() : undefined
  };
};

export const FeedPage = ({ searchQuery }: { searchQuery: string }) => {
  const { user } = useAuth();
  const { t, formatDate, formatTime } = useI18n();
  const navigate = useNavigate();

  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [composerOpen, setComposerOpen] = useState(false);
  const [composerText, setComposerText] = useState('');
  const [composerTags, setComposerTags] = useState('');
  const [composerGroup, setComposerGroup] = useState(user?.group ?? '');
  const [filterCategory, setFilterCategory] = useState('all');
  const [composerCategory, setComposerCategory] = useState('announcements');
  const [actionNotice, setActionNotice] = useState<string | null>(null);
  const [commentPostId, setCommentPostId] = useState<string | null>(null);
  const [commentText, setCommentText] = useState('');
  const [comments, setComments] = useState<Comment[]>([]);
  const [olderPosts, setOlderPosts] = useState<Post[]>([]);
  const [lastPostDoc, setLastPostDoc] = useState<QueryDocumentSnapshot | null>(null);
  const [hasMorePosts, setHasMorePosts] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);

  const formatPostTime = (date?: Date) => {
    if (!date) return t('time.recently');
    const today = new Date();
    const sameDay =
      date.getDate() === today.getDate() &&
      date.getMonth() === today.getMonth() &&
      date.getFullYear() === today.getFullYear();
    const time = formatTime(date);
    return sameDay
      ? `${t('time.today')}, ${time}`
      : `${formatDate(date, { day: 'numeric', month: 'short' })}, ${time}`;
  };

  useEffect(() => {
    const postsQuery = query(
      collection(db, 'posts'),
      orderBy('createdAt', 'desc'),
      limit(POSTS_PAGE_SIZE)
    );

    const unsubscribe = onSnapshot(postsQuery, (snapshot) => {
      setPosts(snapshot.docs.map(mapPostDoc));
      setLastPostDoc(snapshot.docs[snapshot.docs.length - 1] ?? null);
      setHasMorePosts(snapshot.docs.length === POSTS_PAGE_SIZE);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const mergedPosts = useMemo(() => {
    const firstPageIds = new Set(posts.map((post) => post.id));
    const older = olderPosts.filter((post) => !firstPageIds.has(post.id));
    return [...posts, ...older];
  }, [posts, olderPosts]);

  const loadMorePosts = useCallback(async () => {
    if (!lastPostDoc || loadingMore || !hasMorePosts) return;
    setLoadingMore(true);
    try {
      const nextQuery = query(
        collection(db, 'posts'),
        orderBy('createdAt', 'desc'),
        startAfter(lastPostDoc),
        limit(POSTS_PAGE_SIZE)
      );
      const snapshot = await getDocs(nextQuery);
      const nextPosts = snapshot.docs.map(mapPostDoc);
      setOlderPosts((current) => {
        const ids = new Set(current.map((post) => post.id));
        return [...current, ...nextPosts.filter((post) => !ids.has(post.id))];
      });
      setLastPostDoc(snapshot.docs[snapshot.docs.length - 1] ?? lastPostDoc);
      setHasMorePosts(snapshot.docs.length === POSTS_PAGE_SIZE);
    } finally {
      setLoadingMore(false);
    }
  }, [hasMorePosts, lastPostDoc, loadingMore]);

  useEffect(() => {
    if (user?.group) setComposerGroup(user.group);
  }, [user?.group]);

  useEffect(() => {
    if (!commentPostId) {
      setComments([]);
      return;
    }
    const commentsQuery = query(
      collection(db, 'posts', commentPostId, 'comments'),
      orderBy('createdAt', 'desc'),
      limit(COMMENTS_LIMIT)
    );

    return onSnapshot(commentsQuery, (snapshot) => {
      setComments(
        snapshot.docs.map((docSnap) => {
          const data = docSnap.data() as Omit<Comment, 'id'>;
          return {
            id: docSnap.id,
            ...data,
            createdAt: data.createdAt instanceof Timestamp ? data.createdAt.toDate() : undefined
          };
        }).reverse()
      );
    });
  }, [commentPostId]);

  const filteredPosts = useMemo(() => {
    const needle = searchQuery.trim().toLowerCase();
    return mergedPosts.filter((post) => {
      if (filterCategory !== 'all' && normalizeCategory(post.category) !== filterCategory) return false;
      if (!needle) return true;
      return [post.text, post.authorName, post.authorGroup, ...(post.tags ?? [])]
        .join(' ')
        .toLowerCase()
        .includes(needle);
    });
  }, [mergedPosts, filterCategory, searchQuery]);

  const handleToggleLike = async (post: Post) => {
    if (!user) {
      navigate('/login', { state: { from: '/' } });
      return;
    }
    const liked = post.likedBy?.includes(user.uid);
    await updateDoc(doc(db, 'posts', post.id), {
      likedBy: liked ? arrayRemove(user.uid) : arrayUnion(user.uid),
      likesCount: increment(liked ? -1 : 1)
    });
  };

  const handleSubmitComment = async (postId: string) => {
    if (!user) {
      navigate('/login', { state: { from: '/' } });
      return;
    }
    if (!commentText.trim()) {
      setActionNotice(t('feed.commentEmptyNotice'));
      return;
    }
    await addDoc(collection(db, 'posts', postId, 'comments'), {
      authorName: user.name,
      authorId: user.uid,
      text: commentText.trim(),
      createdAt: serverTimestamp()
    });
    await updateDoc(doc(db, 'posts', postId), { commentsCount: increment(1) });
    setCommentText('');
    setActionNotice(t('feed.commentAdded'));
  };

  const handleCreatePost = async () => {
    if (!user) {
      navigate('/login', { state: { from: '/' } });
      return;
    }
    if (!composerText.trim()) {
      setActionNotice(t('feed.postTextRequired'));
      return;
    }

    const tags = composerTags
      .split(',')
      .map((tag) => tag.trim())
      .filter(Boolean)
      .map((tag) => (tag.startsWith('#') ? tag : `#${tag}`));

    await addDoc(collection(db, 'posts'), {
      authorId: user.uid,
      authorName: user.name,
      authorGroup: composerGroup || user.group || t('feed.groupFallback'),
      text: composerText.trim(),
      tags,
      category: composerCategory,
      createdAt: serverTimestamp(),
      likesCount: 0,
      commentsCount: 0,
      bookmarksCount: 0,
      likedBy: [],
      bookmarkedBy: []
    });

    setComposerText('');
    setComposerTags('');
    setComposerOpen(false);
    setActionNotice(t('feed.postPublished'));
  };

  return (
    <>
      <PageHeader
        title={t('feed.title')}
        subtitle={t('feed.subtitle')}
        actions={
          <button type="button" className="btn btn-primary feed-composer" onClick={() => setComposerOpen(true)}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path d="M12 5v14M5 12h14" strokeLinecap="round" />
            </svg>
            {t('feed.newPost')}
          </button>
        }
      />

      <div className="feed-toolbar">
        <div className="filter-tabs" role="tablist" aria-label={t('feed.filtersAria')}>
          {categories.map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={filterCategory === item.id}
              className={`filter-tab ${filterCategory === item.id ? 'is-active' : ''}`}
              onClick={() => setFilterCategory(item.id)}
            >
              {t(item.key)}
            </button>
          ))}
        </div>
      </div>

      {actionNotice && (
        <div className="notice notice-accent" style={{ marginBottom: 12, display: 'flex', justifyContent: 'space-between', gap: 12 }}>
          <span>{actionNotice}</span>
          <button type="button" className="btn btn-quiet btn-sm" onClick={() => setActionNotice(null)}>
            {t('common.hide')}
          </button>
        </div>
      )}

      <div className="post-list">
        {loading &&
          [0, 1, 2].map((item) => (
            <div key={`skeleton-${item}`} className="skeleton-post" aria-hidden="true">
              <div className="skeleton-row">
                <span className="skeleton-bar skeleton-avatar" />
                <div className="skeleton-stack">
                  <span className="skeleton-bar skeleton-line" />
                  <span className="skeleton-bar skeleton-line is-meta" />
                </div>
              </div>
              <span className="skeleton-bar skeleton-line is-body" />
              <span className="skeleton-bar skeleton-line is-body is-short" />
            </div>
          ))}

        {filteredPosts.map((post, index) => {
          const liked = user ? post.likedBy?.includes(user.uid) : false;
          const commentsOpen = commentPostId === post.id;
          return (
            <article key={post.id} className="post" style={{ animationDelay: `${Math.min(index, 5) * 35}ms` }}>
              <div className="post-head">
                <Link to={`/users/${post.authorId}`} className="post-author-link">
                  <Avatar name={post.authorName} size={40} />
                  <div className="post-head-main">
                    <p className="post-author">{post.authorName}</p>
                    <div className="post-meta">
                      <span>{post.authorGroup}</span>
                      <span aria-hidden="true">·</span>
                      <span>{formatPostTime(post.createdAt)}</span>
                    </div>
                  </div>
                </Link>
                <span className="post-category">{t(`categories.${normalizeCategory(post.category)}`)}</span>
              </div>

              <p className="post-body">{post.text}</p>

              {post.tags?.length > 0 && (
                <div className="post-tags">
                  {post.tags.map((tag) => (
                    <span key={tag} className="tag">{tag}</span>
                  ))}
                </div>
              )}

              <div className="post-actions">
                <button
                  type="button"
                  className={`action-btn ${liked ? 'is-active' : ''}`}
                  onClick={() => handleToggleLike(post)}
                  aria-label={liked ? t('feed.likeRemove') : t('feed.likeAdd')}
                >
                  <svg viewBox="0 0 24 24" fill={liked ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
                    <path d="M4.3 6.3a4.5 4.5 0 0 0 0 6.4L12 20.4l7.7-7.7a4.5 4.5 0 0 0-6.4-6.4L12 7.6l-1.3-1.3a4.5 4.5 0 0 0-6.4 0Z" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  {post.likesCount ?? 0}
                </button>
                <button
                  type="button"
                  className={`action-btn ${commentsOpen ? 'is-active' : ''}`}
                  onClick={() => {
                    setCommentPostId(commentsOpen ? null : post.id);
                    setCommentText('');
                  }}
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
                    <path d="M4 5.5h16v11H9l-5 3v-14Z" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  {post.commentsCount ?? 0}
                </button>
              </div>

              {commentsOpen && (
                <div className="comments-block">
                  {comments.length === 0 && <p className="meta">{t('feed.noComments')}</p>}
                  {comments.map((comment) => (
                    <div key={comment.id} className="comment-row">
                      {comment.authorId ? (
                        <Link to={`/users/${comment.authorId}`} className="comment-avatar-link" aria-label={t('feed.profileAria', { name: comment.authorName })}>
                          <Avatar name={comment.authorName} size={30} />
                        </Link>
                      ) : (
                        <Avatar name={comment.authorName} size={30} />
                      )}
                      <div className="comment-main">
                        <div className="comment-head">
                          <p className="comment-author">
                            {comment.authorId ? (
                              <Link to={`/users/${comment.authorId}`} className="user-link">{comment.authorName}</Link>
                            ) : (
                              comment.authorName
                            )}
                          </p>
                          <time className="comment-time">{formatPostTime(comment.createdAt)}</time>
                        </div>
                        <p className="comment-text">{comment.text}</p>
                      </div>
                    </div>
                  ))}
                  <div className="comment-form">
                    <input
                      value={commentText}
                      onChange={(event) => setCommentText(event.target.value)}
                      placeholder={t('feed.commentPlaceholder')}
                      className="input"
                      style={{ minHeight: 36 }}
                    />
                    <button type="button" className="btn btn-primary btn-sm" onClick={() => handleSubmitComment(post.id)}>
                      {t('common.send')}
                    </button>
                  </div>
                </div>
              )}
            </article>
          );
        })}

        {!loading && filteredPosts.length === 0 && (
          <div className="empty-state">
            <strong>{searchQuery.trim() ? t('feed.emptySearchTitle') : t('feed.emptyTitle')}</strong>
            {searchQuery.trim() ? t('feed.emptySearchText') : t('feed.emptyText')}
          </div>
        )}

        {!loading && hasMorePosts && filterCategory === 'all' && !searchQuery.trim() && (
          <div style={{ paddingTop: 4 }}>
            <button type="button" className="btn btn-quiet" onClick={loadMorePosts} disabled={loadingMore}>
              {loadingMore ? t('common.loadingMore') : t('common.showMore')}
            </button>
          </div>
        )}
      </div>

      {composerOpen && (
        <div className="modal-backdrop" onClick={() => setComposerOpen(false)}>
          <div className="modal" role="dialog" aria-modal="true" aria-label={t('feed.newPostTitle')} onClick={(event) => event.stopPropagation()}>
            <div className="modal-head">
              <h2 className="modal-title">{t('feed.newPostTitle')}</h2>
              <button type="button" className="icon-btn" onClick={() => setComposerOpen(false)} aria-label={t('common.close')}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                  <path d="M6 18 18 6M6 6l12 12" strokeLinecap="round" />
                </svg>
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div className="field">
                <label className="field-label" htmlFor="post-text">{t('feed.text')}</label>
                <textarea
                  id="post-text"
                  value={composerText}
                  onChange={(event) => setComposerText(event.target.value)}
                  placeholder={t('feed.whatsNew')}
                  className="textarea"
                />
              </div>

              <div className="form-grid">
                <div className="field">
                  <label className="field-label" htmlFor="post-group">{t('feed.group')}</label>
                  <input
                    id="post-group"
                    value={composerGroup}
                    onChange={(event) => setComposerGroup(event.target.value)}
                    placeholder={t('feed.groupFallback')}
                    className="input"
                  />
                </div>
                <div className="field">
                  <label className="field-label" htmlFor="post-tags">{t('feed.tags')}</label>
                  <input
                    id="post-tags"
                    value={composerTags}
                    onChange={(event) => setComposerTags(event.target.value)}
                    placeholder={t('feed.tagsPlaceholder')}
                    className="input"
                  />
                </div>
              </div>

              <div className="field">
                <span className="field-label">{t('feed.category')}</span>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {categories
                    .filter((item) => item.id !== 'all')
                    .map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        className={`filter-tab ${composerCategory === item.id ? 'is-active' : ''}`}
                        onClick={() => setComposerCategory(item.id)}
                      >
                        {t(item.key)}
                      </button>
                    ))}
                </div>
              </div>
            </div>

            <div className="modal-actions">
              <button type="button" className="btn btn-quiet" onClick={() => setComposerOpen(false)}>
                {t('common.cancel')}
              </button>
              <button type="button" className="btn btn-primary" onClick={handleCreatePost}>
                {t('feed.publish')}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

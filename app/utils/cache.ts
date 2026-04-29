import AsyncStorage from "@react-native-async-storage/async-storage";

const KEY = "@offline_articles";

export async function getArticles() {
  const data = await AsyncStorage.getItem(KEY);
  return data ? JSON.parse(data) : [];
}

export async function saveArticle(article: any) {
  const existing = await getArticles();

  // 🔥 prevent duplicates
  const filtered = existing.filter((a: any) => a.url !== article.url);

  const updated = [
    {
      ...article,
      savedAt: Date.now(), // 🔥 important for sorting
    },
    ...filtered,
  ];

  await AsyncStorage.setItem(KEY, JSON.stringify(updated));
}

export async function getArticleByUrl(url: string) {
  const articles = await getArticles();
  return articles.find((a: any) => a.url === url);
}

export async function removeArticle(url: string) {
  const articles = await getArticles();
  const updated = articles.filter((a: any) => a.url !== url);
  await AsyncStorage.setItem(KEY, JSON.stringify(updated));
}

import { getRequestConfig } from "next-intl/server";
import { cookies } from "next/headers";
import { getDictionary } from "./messages";

export default getRequestConfig(async () => {
  const store = await cookies();
  const language = store.get("LUMEN_LOCALE")?.value;

  const locale =
    language === "tg" || language === "en"
      ? language
      : "ru";

  return {
    locale,
    messages: {
      Cinema: getDictionary(locale),
    },
  };
});
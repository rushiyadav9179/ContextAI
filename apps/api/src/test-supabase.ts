import { supabase } from "./config/supabase.js";

async function main() {
  const { data, error } = await supabase
    .from("documents")
    .select("*")
    .limit(1);

  if (error) {
    throw error;
  }

  console.log("Supabase connected successfully!");
  console.log("Documents:", data);
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});

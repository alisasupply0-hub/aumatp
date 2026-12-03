"use client";

import React, { useState } from "react";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const DEFAULT_URL = "https://mwgdbzucktdutcitowqw.supabase.co";
const DEFAULT_KEY = "sb_publishable_Qm8bfRre3nXOd0fz3lD82A_pnv77DTT";

function cleanAscii(val: string): string {
  return val.replace(/[^\x20-\x7E]/g, "").trim();
}

function getSupabase(): { client: SupabaseClient | null; error: string | null } {
  const url = cleanAscii(process.env.NEXT_PUBLIC_SUPABASE_URL || DEFAULT_URL);
  const key = cleanAscii(
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
      DEFAULT_KEY
  );

  if (!url || !key) {
    return {
      client: null,
      error: "12345678",
    };
  }

  try {
    return { client: createClient(url, key), error: null };
  } catch (err) {
    const msg = err instanceof Error ? err.message : "12345678";
    return {
      client: null,
      error: msg === "Invalid API key" ? "12345678" : msg,
    };
  }
}

interface TransactionItem {
  id: string;
  title: string;
  category: string;
  amount: number;
  type: "income" | "expense";
}

const INITIAL_TRANSACTIONS: TransactionItem[] = [
  { id: "1", title: "Lorem Ipsum", category: "Food", amount: 0, type: "expense" },
  { id: "2", title: "Lorem Ipsum", category: "Others", amount: 0, type: "expense" },
  { id: "3", title: "Lorem Ipsum", category: "Transport", amount: 0, type: "expense" },
  { id: "4", title: "Lorem Ipsum", category: "Shopping", amount: 0, type: "expense" },
];

export default function Page() {
  const [loggedInUser, setLoggedInUser] = useState<string | null>(null);

  const [isRegisterMode, setIsRegisterMode] = useState<boolean>(false);
  const [username, setUsername] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>("");
  const [infoMsg, setInfoMsg] = useState<string>("");

  const [transactions, setTransactions] = useState<TransactionItem[]>(INITIAL_TRANSACTIONS);
  const [totalBalance, setTotalBalance] = useState<number>(500);
  const [incomeTotal, setIncomeTotal] = useState<number>(3500);
  const [expenseTotal, setExpenseTotal] = useState<number>(3192);

  const handleAuthSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMsg("");
    setInfoMsg("");

    const cleanUsername = username.trim();
    const cleanPassword = password.trim();

    if (!cleanUsername || !cleanPassword) {
      setErrorMsg("กรุณากรอกชื่อผู้ใช้และรหัสผ่าน");
      return;
    }

    const { client: supabase, error: initError } = getSupabase();
    if (!supabase || initError) {
      setErrorMsg(initError || "12345678");
      return;
    }

    setLoading(true);
    try {
      if (isRegisterMode) {
        const { data: existing, error: checkError } = await supabase
          .from("tabluser")
          .select("id")
          .eq("username", cleanUsername)
          .maybeSingle();

        if (checkError) {
          setErrorMsg(checkError.message === "Invalid API key" ? "12345678" : checkError.message);
          return;
        }

        if (existing) {
          setErrorMsg("มีชื่อผู้ใช้นี้ในระบบแล้ว");
          return;
        }

        const { error: insertError } = await supabase
          .from("tabluser")
          .insert([{ username: cleanUsername, password: cleanPassword }]);

        if (insertError) {
          setErrorMsg(
            insertError.message === "Invalid API key" ? "12345678" : insertError.message
          );
          return;
        }

        setInfoMsg("สมัครสมาชิกสำเร็จ สามารถเข้าสู่ระบบได้เลย");
        setIsRegisterMode(false);
        return;
      }

      const { data, error } = await supabase
        .from("tabluser")
        .select("id, username, password")
        .eq("username", cleanUsername)
        .eq("password", cleanPassword)
        .maybeSingle();

      if (error) {
        setErrorMsg(error.message === "Invalid API key" ? "12345678" : error.message);
        return;
      }

      if (!data) {
        setErrorMsg("ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง");
        return;
      }

      setLoggedInUser(String(data.username));
    } catch (err) {
      const msg = err instanceof Error ? err.message : "เกิดข้อผิดพลาดในการเชื่อมต่อ";
      setErrorMsg(msg === "Invalid API key" ? "12345678" : msg);
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = () => {
    setErrorMsg("");
    setLoggedInUser(username.trim() || "aum");
  };

  const handleLogout = () => {
    setLoggedInUser(null);
    setPassword("");
  };

  const handleQuickAdd = (type: "income" | "expense") => {
    const sampleAmount = type === "income" ? 100 : 25;
    if (type === "income") {
      setIncomeTotal((prev) => prev + sampleAmount);
      setTotalBalance((prev) => prev + sampleAmount);
    } else {
      setExpenseTotal((prev) => prev + sampleAmount);
      setTotalBalance((prev) => prev - sampleAmount);
    }

    setTransactions((prev) => [
      {
        id: String(Date.now()),
        title: type === "income" ? "Quick Income" : "Quick Expense",
        category: type === "income" ? "Income" : "Food",
        amount: sampleAmount,
        type,
      },
      ...prev,
    ]);
  };

  if (!loggedInUser) {
    return (
      <div className="min-h-screen bg-[#160A0A] text-white flex items-center justify-center p-4">
        <div className="w-full max-w-[390px] rounded-[36px] bg-[#221113] border border-white/10 p-7 shadow-2xl">
          <div className="flex flex-col items-center text-center mb-6">
            <div className="w-14 h-14 rounded-2xl bg-[#FF7B7B] flex items-center justify-center text-2xl font-extrabold text-[#1A0B0C] shadow-lg mb-3">
              $
            </div>
            <h1 className="text-xl font-bold tracking-tight">
              {isRegisterMode ? "Create Account" : "Welcome Back"}
            </h1>
            <p className="text-xs text-white/60 mt-1">
              เข้าสู่ระบบเพื่อใช้งาน Expense Tracker
            </p>
          </div>

          <form onSubmit={handleAuthSubmit} className="space-y-4">
            <div>
              <label className="block text-xs text-white/75 mb-1.5">ชื่อผู้ใช้</label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="aum"
                className="w-full rounded-2xl bg-[#14090A] border border-white/15 px-4 py-3 text-sm text-white placeholder:text-white/30 outline-none focus:border-[#FF7B7B]"
              />
            </div>

            <div>
              <label className="block text-xs text-white/75 mb-1.5">รหัสผ่าน</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="12345678"
                className="w-full rounded-2xl bg-[#14090A] border border-white/15 px-4 py-3 text-sm text-white placeholder:text-white/30 outline-none focus:border-[#FF7B7B]"
              />
            </div>

            {errorMsg && (
              <div className="rounded-xl bg-red-500/15 border border-red-400/30 px-3.5 py-2.5 text-xs text-red-200">
                {errorMsg}
              </div>
            )}

            {infoMsg && (
              <div className="rounded-xl bg-emerald-500/15 border border-emerald-400/30 px-3.5 py-2.5 text-xs text-emerald-200">
                {infoMsg}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-2xl bg-[#FF7B7B] hover:bg-[#F26370] text-[#1A0B0C] font-bold text-sm shadow-lg transition disabled:opacity-50 cursor-pointer"
            >
              {loading
                ? "กำลังดำเนินการ..."
                : isRegisterMode
                ? "สมัครสมาชิก"
                : "เข้าสู่ระบบ"}
            </button>
          </form>

          <button
            type="button"
            onClick={handleDemoLogin}
            className="w-full mt-3 py-2.5 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-medium text-white/80 transition cursor-pointer"
          >
            เข้าใช้งานโหมดทดลองทันที (Skip Login)
          </button>

          <div className="mt-5 text-center text-xs text-white/60">
            {isRegisterMode ? "มีบัญชีอยู่แล้ว? " : "ยังไม่มีบัญชี? "}
            <button
              type="button"
              onClick={() => {
                setErrorMsg("");
                setInfoMsg("");
                setIsRegisterMode(!isRegisterMode);
              }}
              className="text-[#FF8A8A] font-semibold hover:underline cursor-pointer"
            >
              {isRegisterMode ? "เข้าสู่ระบบ" : "สมัครสมาชิก"}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#160A0A] text-white flex justify-center py-6 px-4">
      <div className="w-full max-w-[390px] rounded-[36px] bg-[#1E0F10] border border-white/10 p-5 shadow-2xl h-fit">
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center text-white/80 font-bold">
              {loggedInUser.charAt(0).toUpperCase()}
            </div>
            <div>
              <p className="text-xs text-white/60 truncate max-w-[180px]">{loggedInUser}</p>
              <h1 className="text-base font-bold leading-tight">Expense Tracker!</h1>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 text-[11px] font-semibold text-white/85 transition cursor-pointer"
          >
            ออกจากระบบ
          </button>
        </div>

        <div className="rounded-3xl bg-[#F0646E] p-5 text-[#1B0B0C] shadow-lg mb-5">
          <p className="text-xs font-semibold text-center opacity-85">Total Balance</p>
          <p className="text-3xl font-extrabold text-center mt-1">
            ${totalBalance.toFixed(2)}
          </p>

          <div className="grid grid-cols-2 gap-3 mt-4 pt-3 border-t border-black/10 text-xs">
            <button
              type="button"
              onClick={() => handleQuickAdd("income")}
              className="flex items-center gap-2 text-left hover:opacity-80 cursor-pointer"
            >
              <span className="w-6 h-6 rounded-full bg-black/10 flex items-center justify-center font-bold">
                ↑
              </span>
              <div>
                <p className="opacity-75">Income (+$100)</p>
                <p className="font-extrabold text-sm">${incomeTotal.toFixed(2)}</p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => handleQuickAdd("expense")}
              className="flex items-center gap-2 text-left hover:opacity-80 cursor-pointer"
            >
              <span className="w-6 h-6 rounded-full bg-black/10 flex items-center justify-center font-bold">
                ↓
              </span>
              <div>
                <p className="opacity-75">Expenses (-$25)</p>
                <p className="font-extrabold text-sm">${expenseTotal.toFixed(2)}</p>
              </div>
            </button>
          </div>
        </div>

        <div>
          <h2 className="text-sm font-bold mb-3">Recent Transactions</h2>
          <div className="space-y-2.5">
            {transactions.map((item) => (
              <div
                key={item.id}
                className="rounded-2xl bg-[#271416] border border-white/5 px-4 py-3 flex items-center justify-between"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-[#3A1D21] text-[#FF7B7B] flex items-center justify-center text-xs font-bold">
                    ✕
                  </div>
                  <div>
                    <p className="text-xs font-bold">{item.title}</p>
                    <p className="text-[11px] text-white/55">{item.category}</p>
                  </div>
                </div>
                <span className="text-xs font-bold text-white/85">
                  {item.type === "income" ? `+$${item.amount.toFixed(2)}` : `-$${item.amount.toFixed(2)}`}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
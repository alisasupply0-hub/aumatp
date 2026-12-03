"use client";

import React, { useState, useEffect } from "react";
import { createClient, type SupabaseClient, type User } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";

const supabase: SupabaseClient | null =
  supabaseUrl && supabaseAnonKey ? createClient(supabaseUrl, supabaseAnonKey) : null;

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
  const [checkingSession, setCheckingSession] = useState<boolean>(true);
  const [user, setUser] = useState<User | null>(null);
  const [demoLoggedIn, setDemoLoggedIn] = useState<boolean>(false);
  const [demoEmail, setDemoEmail] = useState<string>("");

  // Login / Register state
  const [isRegisterMode, setIsRegisterMode] = useState<boolean>(false);
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>("");
  const [infoMsg, setInfoMsg] = useState<string>("");

  // Expense Tracker state
  const [transactions, setTransactions] = useState<TransactionItem[]>(INITIAL_TRANSACTIONS);
  const [totalBalance, setTotalBalance] = useState<number>(500);
  const [incomeTotal, setIncomeTotal] = useState<number>(3500);
  const [expenseTotal, setExpenseTotal] = useState<number>(3192);

  useEffect(() => {
    if (!supabase) {
      setCheckingSession(false);
      return;
    }

    supabase.auth.getSession().then(({ data }) => {
      setUser(data.session?.user ?? null);
      setCheckingSession(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      setCheckingSession(false);
    });

    return () => {
      listener.subscription.unsubscribe();
    };
  }, []);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setInfoMsg("");

    if (!email.trim() || !password.trim()) {
      setErrorMsg("กรุณากรอกอีเมลและรหัสผ่าน");
      return;
    }

    if (!supabase) {
      setErrorMsg("ยังไม่ได้ตั้งค่า NEXT_PUBLIC_SUPABASE_URL หรือ ANON_KEY");
      return;
    }

    setLoading(true);
    try {
      if (isRegisterMode) {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
        });
        if (error) {
          setErrorMsg(error.message);
        } else if (data.session?.user) {
          setUser(data.session.user);
        } else {
          setInfoMsg("สมัครสมาชิกสำเร็จ กรุณายืนยันอีเมลก่อนเข้าสู่ระบบ");
        }
      } else {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (error) {
          setErrorMsg("อีเมลหรือรหัสผ่านไม่ถูกต้อง");
        } else {
          setUser(data.user);
        }
      }
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = () => {
    setErrorMsg("");
    setDemoEmail(email.trim() || "user@example.com");
    setDemoLoggedIn(true);
  };

  const handleLogout = async () => {
    if (supabase && user) {
      await supabase.auth.signOut();
    }
    setUser(null);
    setDemoLoggedIn(false);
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

  const isAuthenticated = Boolean(user || demoLoggedIn);
  const displayUserLabel = user?.email || demoEmail || "Expense Tracker!";

  if (checkingSession) {
    return (
      <div className="min-h-screen bg-[#160A0A] text-white flex items-center justify-center text-sm">
        กำลังตรวจสอบสถานะการเข้าสู่ระบบ...
      </div>
    );
  }

  // หน้าล็อกอิน (เปิดขึ้นมาก่อนเสมอเมื่อยังไม่ล็อกอิน)
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#160A0A] text-white flex items-center justify-center p-4">
        <div className="w-full max-w-[390px] rounded-[36px] bg-[#221113] border border-white/10 p-7 shadow-2xl">
          <div className="flex flex-col items-center text-center mb-6">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#FF7B7B] to-[#E05260] flex items-center justify-center text-2xl font-extrabold text-[#1A0B0C] shadow-lg mb-3">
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
              <label className="block text-xs text-white/75 mb-1.5">อีเมล</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="w-full rounded-2xl bg-[#14090A] border border-white/15 px-4 py-3 text-sm text-white placeholder:text-white/30 outline-none focus:border-[#FF7B7B]"
              />
            </div>

            <div>
              <label className="block text-xs text-white/75 mb-1.5">รหัสผ่าน</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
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
              className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-[#FF7B7B] to-[#F26370] text-[#1A0B0C] font-bold text-sm shadow-lg hover:opacity-95 transition disabled:opacity-50 cursor-pointer"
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

  // หน้าแอปหลัก (แสดงหลังล็อกอินสำเร็จ)
  return (
    <div className="min-h-screen bg-[#160A0A] text-white flex justify-center py-6 px-4">
      <div className="w-full max-w-[390px] rounded-[36px] bg-[#1E0F10] border border-white/10 p-5 shadow-2xl h-fit">
        {/* Header */}
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center text-white/80 font-bold">
              {displayUserLabel.charAt(0).toUpperCase()}
            </div>
            <div>
              <p className="text-xs text-white/60 truncate max-w-[180px]">{displayUserLabel}</p>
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

        {/* Balance Card */}
        <div className="rounded-3xl bg-gradient-to-br from-[#FF8686] to-[#F0646E] p-5 text-[#1B0B0C] shadow-lg mb-5">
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

        {/* Recent Transactions */}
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
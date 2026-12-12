import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

const QUESTIONS = [
  {
    q: "How much can I borrow?",
    a: "New borrowers start with a limit of up to ₱1,500. PHLEND sets it from your declared income and existing obligations, and raises it as you repay on time.",
  },
  {
    q: "What does it cost?",
    a: "A flat 5% per month on the amount you draw, with no processing fee. The interest and the total you will repay are shown before you accept any offer.",
  },
  {
    q: "How quickly do I get the money?",
    a: "Once your limit is approved you can draw right away and send the funds to your e-wallet or bank account through InstaPay or PESOnet.",
  },
  {
    q: "What do I need to apply?",
    a: "A Philippine mobile number, an email address, a valid government ID and your income details. Borrowers must be between 18 and 65 years old.",
  },
  {
    q: "How do I repay?",
    a: "Open PHLEND, tap scan to pay, and point your camera at any QR Ph, GCash, Maya or bank code. The amount is deducted from your PHLEND balance and your loan updates instantly.",
  },
];

export default function FaqSection() {
  return (
    <section id="faq" className="scroll-mt-24 bg-[#F4F8FD]">
      <div className="mx-auto w-full max-w-[1180px] px-5 py-20 sm:px-8 lg:py-24">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-16">
          <div>
            <p className="font-display text-[10.5px] font-semibold uppercase tracking-[0.2em] text-[#007DFE]">
              FAQ
            </p>
            <h2 className="mt-4 font-display text-[30px] font-bold leading-[1.05] tracking-[-0.03em] text-[#0B1B33] sm:text-[40px]">
              Straight answers
            </h2>
            <p className="mt-4 max-w-[320px] text-[14px] leading-relaxed text-[#5B6472]">
              Anything else? The support team answers inside the app once you have an account.
            </p>
          </div>

          <Accordion type="single" collapsible className="divide-y divide-[#E6EDF6] border-y border-[#E6EDF6]">
            {QUESTIONS.map((item) => (
              <AccordionItem key={item.q} value={item.q} className="border-0">
                <AccordionTrigger className="py-5 text-left font-display text-[14px] font-semibold tracking-tight text-[#0B1B33] hover:no-underline">
                  {item.q}
                </AccordionTrigger>
                <AccordionContent className="pb-5 pr-8 text-[13px] leading-relaxed text-[#5B6472]">
                  {item.a}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </div>
    </section>
  );
}
'use client';

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const faqItems = [
    {
        question: "How do I sell my produce on Kisango?",
        answer: "To sell your produce, you need to create an account and then go to the 'Sell on Kisango' page. From there, select the 'Sell Produce' tab, fill in the details about your product, and submit the form. Your listing will then be live on the market."
    },
    {
        question: "Is there a fee for listing products or jobs?",
        answer: "No, listing products, jobs, or land on Kisango is completely free. We believe in empowering the agricultural community without any barriers."
    },
    {
        question: "How does the wallet work?",
        answer: "Your Kisango wallet is a digital wallet where you can store funds to make purchases on the platform. You receive a welcome bonus upon signing up. All transactions, including purchases and potential earnings, are recorded in your wallet history."
    },
    {
        question: "What is KYC and why is it required?",
        answer: "KYC (Know Your Customer) is a verification process that helps us ensure the safety and security of our platform. By verifying your identity, we build a trusted community for everyone. You can submit your KYC documents through your profile page."
    },
    {
        question: "How can I apply for a job?",
        answer: "To apply for a job, navigate to the 'Jobs' page and browse the available listings. When you find a job you are interested in, click on it to view the details and then click the 'Apply Now' button. Your application will be sent to the employer."
    }
]

export default function FaqPage() {
  return (
    <div className="container mx-auto px-4 py-12">
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-10">
          <h1 className="text-4xl font-bold font-headline">Frequently Asked Questions</h1>
          <p className="text-muted-foreground mt-2">
            Have questions? We've got answers. If you can't find what you're looking for, feel free to contact us.
          </p>
        </div>
        <Accordion type="single" collapsible className="w-full">
          {faqItems.map((item, index) => (
            <AccordionItem value={`item-${index}`} key={index}>
              <AccordionTrigger className="text-left font-semibold">{item.question}</AccordionTrigger>
              <AccordionContent className="text-muted-foreground">
                {item.answer}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </div>
  );
}

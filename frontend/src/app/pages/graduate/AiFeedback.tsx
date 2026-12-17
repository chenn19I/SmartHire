import { useState } from "react";
import { useApp } from "../../context/AppContext";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "../../components/ui/card";
import { Button } from "../../components/ui/button";
import { Sparkles, Loader2, RefreshCw, FileText } from "lucide-react";
import ReactMarkdown from "react-markdown";
import { Link } from "react-router";

export function AiFeedback() {
  const { state, fetchCvFeedback, cachedCvFeedback } = useApp();
  const [feedback, setFeedback] = useState<string | null>(cachedCvFeedback);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const displayedFeedback = feedback || cachedCvFeedback;

  const hasCv = !!state.currentUser?.cvFileName;

  const handleGetFeedback = async (refresh = false) => {
    setLoading(true);
    setError(null);
    try {
      const result = await fetchCvFeedback(refresh);
      if (result) {
        setFeedback(result);
      } else {
        setError("Failed to get AI feedback. Please ensure you have uploaded a CV.");
      }
    } catch (e: any) {
      setError(
        e?.response?.data?.message ||
          e?.message ||
          "Failed to get AI feedback. Please ensure you have uploaded a CV.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-semibold dark:text-white flex items-center gap-2">
          <Sparkles className="w-8 h-8 text-blue-500" />
          AI CV Feedback
        </h1>
        <p className="text-gray-600 dark:text-gray-400 mt-1">
          Get instant actionable feedback on your CV from SmartHire AI career advisor.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Ask AI to review your CV</CardTitle>
          <CardDescription>
            {hasCv ? (
              <span className="flex items-center gap-1.5 mt-1">
                <FileText className="w-4 h-4 text-blue-500" />
                Active CV: <strong>{state.currentUser?.cvFileName}</strong>
              </span>
            ) : (
              "You haven't uploaded a CV yet. Upload your CV in Settings first."
            )}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap gap-3">
            {hasCv ? (
              <>
                <Button
                  onClick={() => handleGetFeedback(false)}
                  disabled={loading}
                  className="w-full md:w-auto"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Analyzing CV...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4 mr-2" />
                      {displayedFeedback ? "Show Feedback" : "Generate Feedback"}
                    </>
                  )}
                </Button>
                {displayedFeedback && (
                  <Button
                    variant="outline"
                    onClick={() => handleGetFeedback(true)}
                    disabled={loading}
                  >
                    <RefreshCw className="w-4 h-4 mr-2" />
                    Regenerate
                  </Button>
                )}
              </>
            ) : (
              <Link to="/graduate/settings">
                <Button>Go to Settings & Upload CV</Button>
              </Link>
            )}
          </div>

          {error && (
            <div className="p-4 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 rounded-md border border-red-200 dark:border-red-800">
              {error}
            </div>
          )}
        </CardContent>
      </Card>

      {displayedFeedback && (
        <Card>
          <CardHeader>
            <CardTitle className="text-blue-600 dark:text-blue-400">
              AI Feedback Result
            </CardTitle>
          </CardHeader>
          <CardContent className="prose dark:prose-invert max-w-none prose-blue">
            <ReactMarkdown>{displayedFeedback}</ReactMarkdown>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

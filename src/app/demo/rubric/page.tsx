import { RubricEditor } from "@/components/dashboard/RubricEditor";
import { DEFAULT_WEIGHTS, maxScoreFor } from "@/lib/scoring";

export default function DemoRubricPage() {
  return (
    <RubricEditor
      initialWeights={DEFAULT_WEIGHTS}
      initialMax={maxScoreFor(DEFAULT_WEIGHTS)}
    />
  );
}

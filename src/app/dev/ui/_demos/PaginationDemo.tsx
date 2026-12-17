"use client";

import { useState } from "react";
import { LoadMore } from "@/components/ui/LoadMore";
import { PAGE_SIZE, Pagination } from "@/components/ui/Pagination";
import { DemoBlock, DemoForceLoadMore, DemoRow, DemoSection, DemoState } from "../_kit/Demo";

const TOTAL = 18;

/**
 * design-system/components/Pagination/preview.html. Desktop, таблетад дугаартай; утсанд (≤767px) CSS
 * `hr-pager`-ийг нууж «Цааш үзэх»-ийг харуулна. Hover, фокусыг хулгана, Tab-аар шалгана.
 */
export function PaginationDemo() {
  const [page, setPage] = useState(1);
  const [shown, setShown] = useState(PAGE_SIZE);
  const [manyPage, setManyPage] = useState(5);

  return (
    <DemoSection id="pagination" title="Pagination, LoadMore" source="Pagination">
      <DemoBlock>
        <DemoState caption="Desktop, таблет: өмнөх идэвхгүй · 1 одоогийн (утсанд «Цааш үзэх»)" stretch>
          <Pagination page={page} total={TOTAL} onPageChange={setPage}>
            <LoadMore
              shown={shown}
              total={TOTAL}
              onLoadMore={() => setShown((value) => Math.min(TOTAL, value + PAGE_SIZE))}
            />
          </Pagination>
        </DemoState>
      </DemoBlock>

      <DemoBlock>
        <DemoState caption="7-оос олон хуудас: 1 … 4 5 6 … 12" stretch>
          <Pagination page={manyPage} total={96} onPageChange={setManyPage} />
        </DemoState>
      </DemoBlock>

      <DemoBlock>
        <DemoState caption="Холбоос (href): хайлтын системд ээлтэй жагсаалт" stretch>
          <Pagination page={2} total={TOTAL} href={() => "#pagination"} />
        </DemoState>
      </DemoBlock>

      <DemoBlock title="LoadMore: апп-д зөвхөн утсанд (≤767px) харагдана (демод үргэлж)">
        <DemoForceLoadMore>
          <DemoRow alignStart>
            <DemoState caption="Утас: «Цааш үзэх»">
              <LoadMore shown={8} total={TOTAL} />
            </DemoState>
            <DemoState caption="Ачаалж буй">
              <LoadMore shown={8} total={TOTAL} loading />
            </DemoState>
            <DemoState caption="Алдаа">
              <LoadMore shown={8} total={TOTAL} error />
            </DemoState>
          </DemoRow>
        </DemoForceLoadMore>
      </DemoBlock>
    </DemoSection>
  );
}

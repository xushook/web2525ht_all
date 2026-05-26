<template>
    <div>
        <div ref="main" style="width: 600px; height: 400px"></div>
    </div>
</template>

<script lang="ts" setup>
import { ref, reactive, toRefs, onMounted } from 'vue'
import * as echarts from 'echarts';
let main = ref()
const draw = () => {
    // 基于准备好的dom，初始化echarts实例
    var myChart = echarts.init(main.value);

    // 指定图表的配置项和数据
    var option1 = {
        title: {
            text: 'ECharts 入门示例'
        },
        tooltip: {},
        dataset: {
            source: [
                ['Mon', 5, 150, 1048, 'Search Engine'],
                ['Tue', 20, 230, 735, 'Direct'],
                ['Wed', 36, 224, 580, 'Email'],
                ['Thu', 10, 218, 484, 'Union Ads'],
                ['Fri', 10, 135, 300, 'Video Ads'],
                ['Sat', 20, 147, '', ''],
                ['Sun', '', 260, '', '']
            ]
        },
        legend: {
            data: ['销量']
        },
        xAxis: {
            type: 'category'
        },
        yAxis: {
            type: 'value'
        },
        series: [
            {
                type: 'line',
                encode: { y: 2 }
            },
            {
                name: '销量',
                type: 'bar',
                encode: { y: 1 }
            },
            {
                name: 'Access From',
                type: 'pie',
                radius: '50%',
                encode: {
                    itemName: 4,
                    value: 3
                },
                emphasis: {
                    itemStyle: {
                        shadowBlur: 10,
                        shadowOffsetX: 0,
                        shadowColor: 'rgba(0, 0, 0, 0.5)'
                    }
                }
            }
        ]
    };
    // var option2 = {
    //     xAxis: {
    //         type: 'category',
    //         data: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
    //     },
    //     yAxis: {
    //         type: 'value'
    //     },
    //     series: [
    //         {
    //             data: [150, 230, 224, 218, 135, 147, 260],
    //             type: 'line'
    //         }
    //     ]
    // };

    // 使用刚指定的配置项和数据显示图表。
    myChart.setOption(option1);
}
onMounted(() => {
    draw()
})
</script>

<style scoped lang="scss"></style>
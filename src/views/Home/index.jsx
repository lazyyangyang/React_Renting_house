import React, { Component } from "react";
import { BASE_URL } from "../../utils/url";
import { Carousel, Flex, Grid, WingBlank } from "antd-mobile";
import { Link } from "react-router-dom";

import styles from "./index.module.scss";

import axios from "../../utils/axios";
// 加载导航菜单需要的图片
import image1 from "../../assets/images/nav-1.png";
import image2 from "../../assets/images/nav-2.png";
import image3 from "../../assets/images/nav-3.png";
import image4 from "../../assets/images/nav-4.png";

import SearchBar from "../../components/SearchBar";
import { getCurrentCity } from "../../utils/city";

export default class Home extends Component {
  constructor() {
    super();

    this.state = {
      swipers: [],//轮播图
      groups: [],//租房小组
      news: [],//最新资讯
      cityName: '上海',//默认定位城市
      swiperLoading: false,//轮播图是否正在加载
      groupLoading: false,//租房小组是否正在加载
      newsLoading: false,//最新资讯是否正在加载
      swiperError: '',//轮播图请求有没有报错
      groupError: '',//租房小组请求有没有报错
      newsError: ''//最新资讯请求有没有报错
    };
  }

  // 定义的实例属性
  navs = [
    { icon: image1, text: "整租", path: "/layout/houselist" },
    { icon: image2, text: "合租", path: "/layout/houselist" },
    { icon: image3, text: "地图找房", path: "/map" },
    { icon: image4, text: "去出租", path: "/rent/add" }
  ];

  async componentDidMount() {
    //调用获取获取当前城市的API，获取城市名称
    try {
      const city = await getCurrentCity();
      this.setState({
        cityName: city.label
      });

      this.getGroupsData(city.value);
      this.getNewsData(city.value);
    } catch (error) { // 获取城市失败，则不进行后续操作
      console.log('获取城市失败', error);
      //获取定位城市失败，需要兜底，可以填一个默认值
      const defaultArea = 'AREA|88cff55c-aaa4-e2e0';
      this.getGroupsData(defaultArea);
      this.getNewsData(defaultArea);
    }
    this.getSwiperData();

  }

  // 因为请求数据的代码比较类似，所以封装了一个通用的请求数据的方法
  fetchHomeData = async (url, stateKey, loadingKey, errorKey, errorMsg) => {
    this.setState({
      [loadingKey]: true,
      [errorKey]: ""
    });
  
    try {
      const result = await axios.get(url);
  
      this.setState({
        [stateKey]: result.body
      });
    } catch (error) {
      this.setState({
        [errorKey]: error.message || errorMsg
      });
    } finally {
      this.setState({
        [loadingKey]: false
      });
    }
  };
  
  getSwiperData = () => {
    this.fetchHomeData(
      "/home/swiper",
      "swipers",
      "swiperLoading",
      "swiperError",
      "轮播图加载失败"
    );
  };
  
  getGroupsData = (area) => {
    this.fetchHomeData(
      `/home/groups?area=${encodeURIComponent(area)}`,
      "groups",
      "groupLoading",
      "groupError",
      "租房小组加载失败"
    );
  };
  
  getNewsData = (area) => {
    this.fetchHomeData(
      `/home/news?area=${encodeURIComponent(area)}`,
      "news",
      "newsLoading",
      "newsError",
      "资讯加载失败"
    );
  };
  

  // 渲染轮播图
  renderSwiper = () => {
    return (
      <Carousel autoplay infinite>
        {this.state.swipers.map(item => (
          <a
            key={item.id}
            href="http://www.alipay.com"
            style={{ display: "inline-block", width: "100%", height: 212 }}
          >
            <img
              src={`${BASE_URL}${item.imgSrc}`}
              alt=""
              style={{ width: "100%", verticalAlign: "top" }}
              onLoad={() => {
                // fire window resize event to change height
                window.dispatchEvent(new Event("resize"));
                this.setState({ imgHeight: "auto" });
              }}
            />
          </a>
        ))}
      </Carousel>
    );
  };
  
  // 渲染导航菜单
  renderNav() {
    return (
      <Flex className={styles.nav}>
        {this.navs.map(item => {
          return (
            <Flex.Item key={item.text}>
              <Link to={item.path}>
                <img src={item.icon} alt="" />
                <p>{item.text}</p>
              </Link>
            </Flex.Item>
          );
        })}
      </Flex>
    );
  }

  // 渲染租房小组
  renderGroups = () => {
    return (
      <div className={styles.groups}>
        <Flex justify="between">
          <Flex.Item style={{ fontSize: 18, fontWeight: "bold" }}>
            租房小组
          </Flex.Item>
          <Flex.Item align="end">更多</Flex.Item>
        </Flex>
        <Grid
          data={this.state.groups}
          columnNum={2}
          hasLine={false}
          square={false}
          renderItem={item => (
            <div className={styles.navItem}>
              <div className={styles.left}>
                <p>{item.title}</p>
                <p>{item.desc}</p>
              </div>
              <div className={styles.right}>
                <img src={`${BASE_URL}${item.imgSrc}`} />
              </div>
              <div></div>
            </div>
          )}
        />
      </div>
    );
  };

  // 渲染最新资讯
  renderNews = () => {
    return (
      <div className={styles.news}>
        <h3 className={styles.groupTitle}>最新资讯</h3>
        <WingBlank size="md">
          {this.state.news.map(item => {
            return (
              <div key={item.id} className={styles.newsItem}>
                <div className={styles.imgWrap}>
                  <img
                    className={styles.img}
                    src={`${BASE_URL}${item.imgSrc}`}
                    alt=""
                  />
                </div>
                <Flex
                  justify="between"
                  className={styles.content}
                  direction="column"
                >
                  <h3 className={styles.title}>{item.title}</h3>
                  <Flex className={styles.info} justify="between">
                    <span>{item.from}</span>
                    <span>{item.date}</span>
                  </Flex>
                </Flex>
              </div>
            );
          })}
        </WingBlank>
      </div>
    );
  };

  render() {
    const {
      swipers,
      groups,
      news,
      cityName,
      swiperLoading,
      groupLoading,
      newsLoading,
      swiperError,
      groupError,
      newsError
    } = this.state;
  
    return (
      <div className={styles.root}>
        <SearchBar cityName={cityName} />
  
        {/* 渲染轮播图 */}
        {swiperLoading ? (
          <div>轮播图加载中...</div>
        ) : swiperError ? (
          <div>{swiperError}</div>
        ) : swipers.length > 0 ? (
          this.renderSwiper()
        ) : (
          <div>暂无轮播图数据</div>
        )}
  
        {/* 渲染导航菜单 */}
        {this.renderNav()}
  
        {/* 渲染租房小组 */}
        {groupLoading ? (
          <div>租房小组加载中...</div>
        ) : groupError ? (
          <div>{groupError}</div>
        ) : groups.length > 0 ? (
          this.renderGroups()
        ) : (
          <div>暂无租房小组数据</div>
        )}
  
        {/* 渲染最新资讯 */}
        {newsLoading ? (
          <div>资讯加载中...</div>
        ) : newsError ? (
          <div>{newsError}</div>
        ) : news.length > 0 ? (
          this.renderNews()
        ) : (
          <div>暂无资讯数据</div>
        )}
      </div>
    );
  }
}
